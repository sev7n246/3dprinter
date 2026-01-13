/**
 * Email Templates for Order Notifications
 */

import { Order } from '@/types/models';
import { formatPrice } from '@/lib/pricing/engine';

/**
 * Order confirmation email template for customers
 */
export function orderConfirmationTemplate(order: Order): { subject: string; html: string } {
  const itemsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #eee;">
          Mô hình 3D #${item.printJob.modelFileId.substring(0, 8)}
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #eee;">
          ${item.printJob.settings.materialId}
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">
          ${item.quantity}
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">
          ${formatPrice(item.totalPrice)}
        </td>
      </tr>
    `
    )
    .join('');

  const subject = `Xác nhận đơn hàng #${order.orderNumber} - 3D Print SaaS`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">🖨️ 3D Print SaaS</h1>
      </div>

      <div style="background: #fff; padding: 30px; border: 1px solid #eee; border-top: none;">
        <h2 style="color: #333; margin-top: 0;">Cảm ơn bạn đã đặt hàng!</h2>

        <p>Xin chào <strong>${order.shippingAddress.fullName}</strong>,</p>

        <p>Chúng tôi đã nhận được đơn hàng của bạn và đang xử lý. Dưới đây là thông tin chi tiết:</p>

        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Mã đơn hàng:</strong> ${order.orderNumber}</p>
          <p style="margin: 5px 0;"><strong>Trạng thái:</strong> Chờ xử lý</p>
        </div>

        <h3 style="color: #333; border-bottom: 2px solid #667eea; padding-bottom: 10px;">Chi tiết đơn hàng</h3>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background: #f8f9fa;">
              <th style="padding: 12px; text-align: left;">Sản phẩm</th>
              <th style="padding: 12px; text-align: left;">Vật liệu</th>
              <th style="padding: 12px; text-align: center;">SL</th>
              <th style="padding: 12px; text-align: right;">Giá</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" style="padding: 12px; text-align: right; font-weight: bold;">Tổng cộng:</td>
              <td style="padding: 12px; text-align: right; font-weight: bold; color: #667eea; font-size: 18px;">
                ${formatPrice(order.pricing.total)}
              </td>
            </tr>
          </tfoot>
        </table>

        <h3 style="color: #333; border-bottom: 2px solid #667eea; padding-bottom: 10px;">Địa chỉ giao hàng</h3>

        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
          <p style="margin: 5px 0;"><strong>${order.shippingAddress.fullName}</strong></p>
          <p style="margin: 5px 0;">${order.shippingAddress.phone}</p>
          <p style="margin: 5px 0;">
            ${order.shippingAddress.addressLine1}
            ${order.shippingAddress.addressLine2 ? ', ' + order.shippingAddress.addressLine2 : ''}
          </p>
          <p style="margin: 5px 0;">
            ${order.shippingAddress.ward ? order.shippingAddress.ward + ', ' : ''}
            ${order.shippingAddress.district ? order.shippingAddress.district + ', ' : ''}
            ${order.shippingAddress.city}
          </p>
        </div>

        <div style="margin-top: 30px; padding: 20px; background: #e8f4f8; border-radius: 8px; text-align: center;">
          <p style="margin: 0; color: #666;">
            Bạn có thể theo dõi trạng thái đơn hàng tại <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard?tab=orders" style="color: #667eea;">Dashboard</a>
          </p>
        </div>
      </div>

      <div style="background: #333; color: #fff; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
        <p style="margin: 0; font-size: 14px;">© 2024 3D Print SaaS. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;

  return { subject, html };
}

/**
 * New order notification email template for admin
 */
export function adminNewOrderTemplate(order: Order): { subject: string; html: string } {
  const subject = `🔔 Đơn hàng mới #${order.orderNumber}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #28a745; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0;">🔔 Đơn Hàng Mới!</h1>
      </div>

      <div style="background: #fff; padding: 30px; border: 1px solid #eee; border-top: none; border-radius: 0 0 10px 10px;">
        <h2 style="color: #333; margin-top: 0;">Đơn hàng #${order.orderNumber}</h2>

        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Khách hàng:</strong> ${order.shippingAddress.fullName}</p>
          <p style="margin: 5px 0;"><strong>Email:</strong> ${order.userEmail}</p>
          <p style="margin: 5px 0;"><strong>SĐT:</strong> ${order.shippingAddress.phone}</p>
          <p style="margin: 5px 0;"><strong>Số sản phẩm:</strong> ${order.items.length}</p>
          <p style="margin: 5px 0;"><strong>Tổng tiền:</strong> <span style="color: #28a745; font-weight: bold;">${formatPrice(order.pricing.total)}</span></p>
        </div>

        <div style="text-align: center; margin-top: 20px;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/orders/${order.id}"
             style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Xem Chi Tiết Đơn Hàng
          </a>
        </div>

        ${order.customerNotes ? `
        <div style="margin-top: 20px; padding: 15px; background: #fff3cd; border-radius: 8px;">
          <p style="margin: 0;"><strong>📝 Ghi chú từ khách:</strong></p>
          <p style="margin: 5px 0 0 0;">${order.customerNotes}</p>
        </div>
        ` : ''}
      </div>
    </body>
    </html>
  `;

  return { subject, html };
}

/**
 * Order status update email template
 */
export function orderStatusUpdateTemplate(
  order: Order,
  newStatus: string,
  statusLabel: string
): { subject: string; html: string } {
  const subject = `Cập nhật đơn hàng #${order.orderNumber} - ${statusLabel}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">🖨️ 3D Print SaaS</h1>
      </div>

      <div style="background: #fff; padding: 30px; border: 1px solid #eee; border-top: none; border-radius: 0 0 10px 10px;">
        <h2 style="color: #333; margin-top: 0;">Cập nhật trạng thái đơn hàng</h2>

        <p>Xin chào <strong>${order.shippingAddress.fullName}</strong>,</p>

        <p>Đơn hàng <strong>#${order.orderNumber}</strong> của bạn đã được cập nhật:</p>

        <div style="background: #e8f4f8; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <p style="margin: 0; font-size: 24px; font-weight: bold; color: #667eea;">
            ${statusLabel}
          </p>
        </div>

        <div style="text-align: center; margin-top: 20px;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard?tab=orders"
             style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Xem Đơn Hàng
          </a>
        </div>
      </div>

      <div style="background: #333; color: #fff; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; margin-top: -10px;">
        <p style="margin: 0; font-size: 14px;">© 2024 3D Print SaaS. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;

  return { subject, html };
}
