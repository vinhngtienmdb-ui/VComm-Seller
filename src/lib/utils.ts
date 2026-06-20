import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

export const shareProduct = (product: { id: string; name: string; description?: string }) => {
  const shareData = {
    title: product.name,
    text: product.description || `Xem sản phẩm ${product.name} trên VComm!`,
    url: `${window.location.origin}/product/${product.id}`,
  };

  if (navigator.share) {
    navigator.share(shareData).catch((err) => {
      if (err.name !== 'AbortError') {
        console.error('Lỗi khi chia sẻ:', err);
      }
    });
  } else {
    navigator.clipboard.writeText(shareData.url).then(() => {
      alert("Đã sao chép liên kết vào bộ nhớ tạm!");
    }).catch(err => {
      console.error('Không thể sao chép liên kết:', err);
    });
  }
};
