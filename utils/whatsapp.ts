import { Order, Showroom } from '../types';

export const openWhatsApp = (phone: string, message: string) => {
  // Remove 05 prefix if present and add 966, or keep as is if it's international format
  let cleanPhone = phone.replace(/\D/g, '');
  if (cleanPhone.startsWith('05')) {
    cleanPhone = '966' + cleanPhone.substring(1);
  } else if (cleanPhone.startsWith('5')) {
    cleanPhone = '966' + cleanPhone;
  }

  const encodedMessage = encodeURIComponent(message);
  const url = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
  
  // In a real automated system, this would be an API call. 
  // For frontend demo, we open a new window.
  window.open(url, '_blank');
};

export const sendOrderCreatedWhatsApp = (order: Order) => {
  const trackingLink = `${window.location.origin}?track=${order.id}`;
  
  const message = `مرحباً ${order.customerName}،
شكراً لثقتكم بالخياط الذكي.
تم استلام طلبك بنجاح!

📋 رقم الطلب: ${order.id}
🧵 المنتج: ${order.fabric} - ${order.fabricColor}
🗓 موعد التسليم المتوقع: ${order.deliveryDate}

🔗 يمكنك تتبع حالة الطلب عبر الرابط:
${trackingLink}

نسعد بخدمتكم!`;

  openWhatsApp(order.phone, message);
};

export const sendOrderReadyWhatsApp = (order: Order, showroom: Showroom) => {
  // Use specific Google Map URL if set by admin, otherwise search by address text
  const mapsLink = showroom.googleMapUrl 
    ? showroom.googleMapUrl 
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(showroom.address)}`;

  const message = `مرحباً ${order.customerName}،
خبر سار! 🎉

طلبكم رقم (#${order.id}) جاهز الآن للاستلام.

📍 الموقع: ${showroom.name}
${mapsLink}

ننتظر زيارتكم لاستلام الطلب.`;

  openWhatsApp(order.phone, message);
};
