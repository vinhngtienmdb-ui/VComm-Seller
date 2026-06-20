import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Star, ThumbsUp, Camera, X } from "lucide-react";
import { formatCurrency } from "../lib/utils";
import { submitReviewERP } from "../services/erp";

const mockReviews = [
    {
        id: "1",
        productName: "Áo Thun Nam Cổ Tròn Basic Mềm Mát",
        productImage: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
        rating: 5,
        content: "Áo đẹp, vải mát, form chuẩn, giao hàng nhanh. Sẽ ủng hộ shop thêm.",
        date: "2026-05-01",
        likes: 12
    },
    {
        id: "2",
        productName: "Giày Thể Thao Sneaker Nam Nữ",
        productImage: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
        rating: 4,
        content: "Giày đi vừa tay, dáng đẹp nhưng màu thực tế hơi nhạt hơn hình một xíu.",
        date: "2026-04-20",
        likes: 2
    }
];

const mockUnreviewed = [
    {
        id: "3",
        productName: "Tai Nghe Bluetooth Không Dây",
        productImage: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
    }
];

const MyReviews = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<"unreviewed" | "reviewed">("unreviewed");
    const [unreviewedItems, setUnreviewedItems] = useState(mockUnreviewed);
    const [reviewedItems, setReviewedItems] = useState([...mockReviews]);

    // Review Form State
    const [reviewingId, setReviewingId] = useState<string | null>(null);
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [content, setContent] = useState("");
    const [photos, setPhotos] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            // Mock upload, just create object URLs
            const newPhotos = Array.from(e.target.files).map(f => URL.createObjectURL(f as any));
            setPhotos(prev => [...prev, ...newPhotos]);
        }
    };

    const removePhoto = (index: number) => {
        setPhotos(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmitReview = async (item: any) => {
        if (!content.trim()) {
            alert("Vui lòng nhập nội dung đánh giá");
            return;
        }

        setIsSubmitting(true);
        const reviewData = {
            productId: item.id,
            rating,
            content,
            photos
        };

        const success = await submitReviewERP(reviewData);
        setIsSubmitting(false);

        if (success) {
            alert("Gửi đánh giá thành công!");
            setUnreviewedItems(prev => prev.filter(i => i.id !== item.id));
            setReviewedItems(prev => [{
                id: item.id,
                productName: item.productName,
                productImage: item.productImage,
                rating,
                content,
                date: new Date().toISOString().split('T')[0],
                likes: 0
            }, ...prev]);
            setReviewingId(null);
            setRating(5);
            setContent("");
            setPhotos([]);
        } else {
            alert("Có lỗi xảy ra khi gửi đánh giá. Vui lòng thử lại.");
        }
    };

    return (
        <div className="bg-gray-50 min-h-[60vh] md:py-4">
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-lg font-medium text-gray-800 flex-1">Đánh giá của tôi</h1>
            </div>

            <div className="md:max-w-3xl mx-auto px-0 md:px-0 mt-4">
               <div className="flex bg-white mx-2 md:mx-0 rounded shadow-sm border border-gray-100 overflow-hidden mb-4">
                    <button 
                        onClick={() => setActiveTab("unreviewed")} 
                        className={`flex-1 py-3 text-sm font-medium transition ${activeTab === "unreviewed" ? "bg-orange-50 text-[#ee4d2d]" : "text-gray-600 hover:bg-gray-50"}`}
                    >
                        Chưa đánh giá ({unreviewedItems.length})
                    </button>
                    <button 
                        onClick={() => setActiveTab("reviewed")} 
                        className={`flex-1 py-3 text-sm font-medium transition ${activeTab === "reviewed" ? "bg-orange-50 text-[#ee4d2d]" : "text-gray-600 hover:bg-gray-50"}`}
                    >
                        Đã đánh giá ({reviewedItems.length})
                    </button>
                </div>

                <div className="space-y-4 px-2 md:px-0">
                    {activeTab === "unreviewed" ? (
                        unreviewedItems.length === 0 ? (
                            <div className="bg-white p-8 text-center text-gray-500 rounded-sm shadow-sm">
                                Bạn không có đơn hàng nào cần đánh giá
                            </div>
                        ) : (
                            unreviewedItems.map(item => (
                                <div key={item.id} className="bg-white p-4 shadow-sm rounded-sm">
                                    <div className="flex items-start gap-4 mb-3 border-b border-gray-100 pb-3">
                                        <img src={item.productImage} alt={item.productName} className="w-16 h-16 object-cover rounded-sm border border-gray-100" />
                                        <div className="flex-1">
                                            <h3 className="text-sm font-medium text-gray-800">{item.productName}</h3>
                                        </div>
                                    </div>
                                    
                                    {reviewingId === item.id ? (
                                        <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
                                            <div className="flex items-center justify-center gap-2 py-2">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <Star 
                                                        key={star} 
                                                        size={32} 
                                                        onClick={() => setRating(star)}
                                                        onMouseEnter={() => setHoverRating(star)}
                                                        onMouseLeave={() => setHoverRating(0)}
                                                        className={`cursor-pointer transition ${star <= (hoverRating || rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} 
                                                    />
                                                ))}
                                            </div>
                                            <div className="text-center font-medium text-[#ee4d2d] -mt-2 mb-2 text-sm">
                                                {rating === 1 ? 'Rất tệ' : rating === 2 ? 'Tệ' : rating === 3 ? 'Bình thường' : rating === 4 ? 'Tốt' : 'Tuyệt vời'}
                                            </div>
                                            
                                            <textarea 
                                                value={content}
                                                onChange={(e) => setContent(e.target.value)}
                                                placeholder="Hãy chia sẻ nhận xét của bạn về sản phẩm (chất liệu, màu sắc,...)"
                                                className="w-full text-sm border border-gray-300 rounded-sm p-3 outline-none focus:border-[#ee4d2d] resize-none h-24"
                                            />

                                            <div>
                                                <div className="flex flex-wrap gap-2 mb-2">
                                                    {photos.map((photo, i) => (
                                                        <div key={i} className="relative w-16 h-16 border border-gray-200 rounded-sm overflow-hidden group">
                                                            <img src={photo} className="w-full h-full object-cover" />
                                                            <button 
                                                                onClick={() => removePhoto(i)}
                                                                className="absolute top-0.5 right-0.5 bg-black/50 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition"
                                                            >
                                                                <X size={12} />
                                                            </button>
                                                        </div>
                                                    ))}
                                                    <label className="w-16 h-16 border border-dashed border-[#ee4d2d] text-[#ee4d2d] flex flex-col items-center justify-center cursor-pointer rounded-sm hover:bg-orange-50 transition">
                                                        <Camera size={20} />
                                                        <span className="text-[10px] font-medium mt-1">Thêm ảnh</span>
                                                        <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoUpload} />
                                                    </label>
                                                </div>
                                            </div>

                                            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                                                <button 
                                                    onClick={() => setReviewingId(null)}
                                                    className="px-4 py-2 border border-gray-300 rounded-sm text-gray-700 text-sm hover:bg-gray-50 transition"
                                                >
                                                    Hủy
                                                </button>
                                                <button 
                                                    onClick={() => handleSubmitReview(item)}
                                                    disabled={isSubmitting}
                                                    className="px-6 py-2 bg-[#ee4d2d] text-white rounded-sm text-sm hover:bg-orange-600 transition disabled:opacity-50"
                                                >
                                                    {isSubmitting ? 'Đang gửi...' : 'Gửi đánh giá'}
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-right">
                                            <button 
                                                onClick={() => {
                                                    setReviewingId(item.id);
                                                    setRating(5);
                                                    setContent("");
                                                    setPhotos([]);
                                                }}
                                                className="bg-[#ee4d2d] text-white px-4 py-1.5 rounded-sm text-sm hover:bg-orange-600 transition"
                                            >
                                                Đánh giá ngay
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))
                        )
                    ) : (
                        reviewedItems.length === 0 ? (
                            <div className="bg-white p-8 text-center text-gray-500 rounded-sm shadow-sm">
                                Bạn chưa có đánh giá nào
                            </div>
                        ) : (
                            reviewedItems.map(review => (
                                <div key={review.id} className="bg-white p-4 shadow-sm rounded-sm">
                                    <div className="flex items-start gap-4 mb-3 border-b border-gray-100 pb-3">
                                        <img src={review.productImage} alt={review.productName} className="w-16 h-16 object-cover rounded-sm border border-gray-100" />
                                        <div className="flex-1">
                                            <h3 className="text-sm font-medium text-gray-800 line-clamp-1">{review.productName}</h3>
                                            <div className="flex items-center gap-1 mt-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <Star key={star} size={14} className={star <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-700 leading-relaxed">{review.content}</p>
                                    <div className="flex items-center justify-between mt-3 text-xs text-gray-500 pt-3 border-t border-gray-50">
                                        <span>Đã đánh giá vào {review.date}</span>
                                        <div className="flex items-center gap-1">
                                            <ThumbsUp size={14} /> Hữu ích ({review.likes})
                                        </div>
                                    </div>
                                </div>
                            ))
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default MyReviews;
