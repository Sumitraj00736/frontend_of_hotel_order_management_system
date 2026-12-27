import QRCode from 'qrcode';

const images = new Map();

export const getTableQrImage = (url, size = 260) => {
  if (!url) return Promise.reject(new Error('Missing table URL'));
  const key = `${size}:${url}`;
  if (!images.has(key)) {
    images.set(key, QRCode.toDataURL(url, { width: size, margin: 2 }).catch((error) => {
      images.delete(key);
      throw error;
    }));
  }
  return images.get(key);
};
