'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { isAdminAuthenticated } from '@/actions/auth';
import type { OrderStatus, RepairOrder, ServiceCategory } from '@/types/workshop';

export interface PublicOrderResult {
  success: boolean;
  order?: {
    folio: string;
    customer_name: string;
    device_model: string;
    technical_note: string;
    total_amount: number;
    status: 'recibido' | 'listo';
    updated_at: string;
  };
  error?: string;
}
export async function createQuoteRequest(data: {
  customer_name: string;
  customer_phone: string;
  device_category: ServiceCategory;
  device_model: string;
  issue: string;
}): Promise<{ success: boolean; folio?: string; error?: string }> {
  const customerName = data.customer_name.trim();
  const customerPhone = data.customer_phone.trim();
  const deviceModel = data.device_model.trim();
  const issue = data.issue.trim();

  if (!customerName || !customerPhone || !deviceModel || !issue) {
    return {
      success: false,
      error: 'Completa tu nombre, WhatsApp, equipo y la falla para generar tu folio.',
    };
  }

  const digitsOnly = customerPhone.replace(/\D/g, '');
  if (digitsOnly.length < 10) {
    return {
      success: false,
      error: 'Ingresa un número de WhatsApp válido a 10 dígitos.',
    };
  }

  const technicalNote = `Cotización web: ${issue}`;

  try {
    const rows = (await sql`
      INSERT INTO repair_orders (
        customer_name,
        customer_phone,
        device_category,
        device_model,
        technical_note,
        total_amount,
        status
      ) VALUES (
        ${customerName},
        ${customerPhone},
        ${data.device_category},
        ${deviceModel},
        ${technicalNote},
        0,
        'por_confirmar'
      )
      RETURNING folio
    `) as unknown as Array<{ folio: string }>;

    revalidatePath('/admin');
    return { success: true, folio: rows[0]?.folio };
  } catch (error) {
    console.error('Error al crear solicitud de cotización:', error);
    return {
      success: false,
      error: 'No se pudo generar tu folio. Intenta de nuevo.',
    };
  }
}

// 2. Consulta pública para el cliente
export async function getOrderByFolio(rawFolio: string): Promise<PublicOrderResult> {
  const folio = rawFolio.trim().toUpperCase();

  if (!folio) {
    return { success: false, error: 'Ingresa tu número de folio (ej. NT-101).' };
  }

  try {
    const rows = (await sql`
      SELECT folio, customer_name, device_model, technical_note, total_amount, status, updated_at
      FROM repair_orders
      WHERE UPPER(folio) = ${folio}
      LIMIT 1
    `) as unknown as Array<{
      folio: string;
      customer_name: string;
      device_model: string;
      technical_note: string;
      total_amount: number;
      status: OrderStatus;
      updated_at: string;
    }>;

    if (rows.length === 0) {
      return {
        success: false,
        error: 'No encontramos ese folio. Verifica que esté bien escrito o contáctanos por WhatsApp.',
      };
    }

    const order = rows[0];

    if (order.status === 'por_confirmar') {
      return {
        success: false,
        error: `El folio ${order.folio} está pendiente de confirmar. Envíanos tu mensaje por WhatsApp o trae tu equipo al taller para darle ingreso.`,
      };
    }

    if (order.status === 'entregado') {
      return {
        success: false,
        error: 'Este folio ya fue marcado como entregado. Si tienes alguna duda, escríbenos por WhatsApp.',
      };
    }

    return {
      success: true,
      order: {
        ...order,
        status: order.status,
      },
    };
  } catch (error) {
    console.error('Error al consultar folio:', error);
    return { success: false, error: 'Error al consultar el folio. Intenta nuevamente.' };
  }
}

// 3. Obtener todas las órdenes en /admin (Por confirmar primero)
export async function getAllOrdersForAdmin(): Promise<RepairOrder[]> {
  const authed = await isAdminAuthenticated();
  if (!authed) return [];

  const rows = (await sql`
    SELECT *
    FROM repair_orders
    ORDER BY
      CASE status
        WHEN 'por_confirmar' THEN 1
        WHEN 'recibido' THEN 2
        WHEN 'listo' THEN 3
        WHEN 'entregado' THEN 4
      END,
      updated_at DESC
  `) as unknown as RepairOrder[];

  return rows;
}

// 4. Confirmar una solicitud web (pasa de 'por_confirmar' a 'recibido' conservando su folio)
export async function confirmQuoteOrder(id: number): Promise<{ success: boolean; error?: string }> {
  const authed = await isAdminAuthenticated();
  if (!authed) return { success: false, error: 'No autorizado.' };

  try {
    await sql`
      UPDATE repair_orders
      SET
        status = 'recibido',
        technical_note = 'Equipo recibido en taller para revisión sin costo.',
        updated_at = NOW()
      WHERE id = ${id}
    `;

    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Error al confirmar orden:', error);
    return { success: false, error: 'No se pudo confirmar la orden.' };
  }
}
export interface CreatedOrderSummary {
  folio: string;
  customer_name: string;
  customer_phone: string;
  device_model: string;
  technical_note: string;
  total_amount: number;
}
// 5. Crear orden manualmente desde /admin/registrar (devuelve los datos para enviar por WhatsApp)
export async function createRepairOrder(
  formData: FormData
): Promise<{ success: boolean; order?: CreatedOrderSummary; error?: string }> {
  const authed = await isAdminAuthenticated();
  if (!authed) return { success: false, error: 'No autorizado.' };

  const manualFolio = String(formData.get('folio') ?? '').trim().toUpperCase();
  const customerName = String(formData.get('customer_name') ?? '').trim();
  const customerPhone = String(formData.get('customer_phone') ?? '').trim();
  const deviceCategory = String(formData.get('device_category') ?? 'celular') as ServiceCategory;
  const deviceModel = String(formData.get('device_model') ?? '').trim();
  const technicalNote = String(formData.get('technical_note') ?? '').trim();
  const totalAmount = Number(formData.get('total_amount') ?? 0);

  if (!customerName || !customerPhone || !deviceModel) {
    return {
      success: false,
      error: 'Nombre del cliente, teléfono y modelo del equipo son obligatorios.',
    };
  }

  const note = technicalNote || 'Equipo recibido en taller para revisión sin costo.';
  const amount = Number.isFinite(totalAmount) ? Math.max(0, Math.round(totalAmount)) : 0;

  try {
    const rows = (manualFolio
      ? await sql`
          INSERT INTO repair_orders (
            folio, customer_name, customer_phone, device_category, device_model, technical_note, total_amount, status
          ) VALUES (
            ${manualFolio}, ${customerName}, ${customerPhone}, ${deviceCategory}, ${deviceModel}, ${note}, ${amount}, 'recibido'
          )
          RETURNING folio, customer_name, customer_phone, device_model, technical_note, total_amount
        `
      : await sql`
          INSERT INTO repair_orders (
            customer_name, customer_phone, device_category, device_model, technical_note, total_amount, status
          ) VALUES (
            ${customerName}, ${customerPhone}, ${deviceCategory}, ${deviceModel}, ${note}, ${amount}, 'recibido'
          )
          RETURNING folio, customer_name, customer_phone, device_model, technical_note, total_amount
        `) as unknown as CreatedOrderSummary[];

    revalidatePath('/admin');
    return { success: true, order: rows[0] };
  } catch (error) {
    console.error('Error al crear orden:', error);
    return {
      success: false,
      error: 'No se pudo guardar la orden (verifica que el folio no esté repetido).',
    };
  }
}

export async function updateRepairOrder(
  id: number,
  data: {
    status: OrderStatus;
    total_amount: number;
    technical_note: string;
    customer_phone?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  const authed = await isAdminAuthenticated();
  if (!authed) return { success: false, error: 'No autorizado.' };

  const amount = Number.isFinite(data.total_amount)
    ? Math.max(0, Math.round(data.total_amount))
    : 0;
  const note = data.technical_note.trim() || 'En revisión.';
  const phone = (data.customer_phone ?? '').trim();

  try {
    await sql`
      UPDATE repair_orders
      SET
        status = ${data.status},
        total_amount = ${amount},
        technical_note = ${note},
        customer_phone = ${phone},
        updated_at = NOW()
      WHERE id = ${id}
    `;

    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Error al actualizar orden:', error);
    return { success: false, error: 'No se pudo actualizar la orden.' };
  }
}
// 7. Eliminar orden en /admin
export async function deleteRepairOrder(id: number): Promise<{ success: boolean; error?: string }> {
  const authed = await isAdminAuthenticated();
  if (!authed) return { success: false, error: 'No autorizado.' };

  try {
    await sql`DELETE FROM repair_orders WHERE id = ${id}`;
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Error al eliminar orden:', error);
    return { success: false, error: 'No se pudo eliminar la orden.' };
  }
}