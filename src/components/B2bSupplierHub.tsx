import React, { useState, useEffect } from 'react';

interface RFQ {
  id: string;
  productName: string;
  sku: string;
  quantityNeeded: number;
  targetPrice: number;
  status: string;
  deadline: string;
}

interface Quote {
  id?: string;
  rfqId: string;
  supplierName: string;
  priceOffer: number;
  quantityOffer: number;
  deliveryDate: string;
  status?: string;
  createdAt?: string;
}

interface ChatMessage {
  id: number;
  sender: 'supplier' | 'procurement';
  text: string;
  time: string;
}

export default function B2bSupplierHub() {
  const [activeTab, setActiveTab] = useState<'rfqs' | 'negotiation' | 'scorecard'>('rfqs');
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRfq, setSelectedRfq] = useState<RFQ | null>(null);
  
  // Form states
  const [supplierName, setSupplierName] = useState('Công ty Dược Mỹ Phẩm Lix');
  const [priceOffer, setPriceOffer] = useState('');
  const [quantityOffer, setQuantityOffer] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Negotiation states
  const [selectedChatRfq, setSelectedChatRfq] = useState<RFQ | null>(null);
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({
    "RFQ-2026-001": [
      { id: 1, sender: 'procurement', text: 'Chào quý đối tác Lix, chúng tôi đang cần gấp mặt hàng Combo 2 Túi 5,5Kg Bột Giặt Lix Đậm Đặc với số lượng 500 túi. Mức giá mục tiêu tối đa của chúng tôi là 350.000₫.', time: '09:00' },
      { id: 2, sender: 'supplier', text: 'Chào ban mua hàng VComm, chúng tôi có thể cung cấp đủ số lượng này nhưng với đơn giá đề xuất 360.000₫/túi vì chi phí vận chuyển tăng.', time: '09:30' },
      { id: 3, sender: 'procurement', text: 'Mức giá 360.000₫ hơi vượt ngân sách dự kiến của chúng tôi. Nếu đối tác đồng ý giảm xuống 352.000₫, chúng tôi sẽ duyệt ngay lập tức.', time: '10:00' },
    ],
    "RFQ-2026-002": [
      { id: 1, sender: 'procurement', text: 'Chào đối tác, chúng tôi cần nhập 1.000 gói Chân Gà Ăn Liền Gu Trội để kịp bán lẻ tuần tới. Mức giá trần là 95.000₫/cái.', time: '08:30' },
      { id: 2, sender: 'supplier', text: 'Chào ban mua hàng, chúng tôi có sẵn hàng và có thể đáp ứng giao hàng trước ngày 25/06/2026.', time: '08:45' }
    ]
  });
  const [newMessageText, setNewMessageText] = useState('');
  const [proposedPrice, setProposedPrice] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const fetchRfqs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/b2b/rfqs');
      const data = await res.json();
      if (data.success) {
        setRfqs(data.rfqs);
        
        // Auto-select first RFQ for chat if none is selected
        if (data.rfqs.length > 0 && !selectedChatRfq) {
          setSelectedChatRfq(data.rfqs[0]);
        }

        // Initialize chat history for any RFQs missing it
        data.rfqs.forEach((rfq: RFQ) => {
          if (!chatMessages[rfq.id]) {
            setChatMessages(prev => ({
              ...prev,
              [rfq.id]: [
                {
                  id: Date.now(),
                  sender: 'procurement',
                  text: `Chào đối tác, hệ thống SCM ERP vừa gửi yêu cầu báo giá tự động cho sản phẩm: ${rfq.productName}. Số lượng cần: ${rfq.quantityNeeded.toLocaleString()} sản phẩm. Hạn chót: ${rfq.deadline}. Vui lòng đàm phán hoặc gửi báo giá chính thức.`,
                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
              ]
            }));
          }
        });
      }
    } catch (e) {
      console.error("Error loading RFQs:", e);
      // Mock fallbacks for frontend safety
      setRfqs([
        {
          id: "RFQ-2026-001",
          productName: "Combo 2 Túi 5,5Kg Bột Giặt Lix Đậm Đặc",
          sku: "p_nex_1",
          quantityNeeded: 500,
          targetPrice: 350000,
          status: "Chờ báo giá",
          deadline: "2026-06-30"
        },
        {
          id: "RFQ-2026-002",
          productName: "Combo 10 Gói 33GR Chân Gà Ăn Liền Gu Trội",
          sku: "p_nex_9",
          quantityNeeded: 1000,
          targetPrice: 95000,
          status: "Chờ báo giá",
          deadline: "2026-06-25"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuotes = async () => {
    try {
      const res = await fetch('/api/b2b/quotes');
      const data = await res.json();
      if (data.success) {
        setQuotes(data.quotes);
      }
    } catch (e) {
      console.error("Error loading quotes:", e);
    }
  };

  useEffect(() => {
    fetchRfqs();
    fetchQuotes();
  }, []);

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRfq) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/b2b/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rfqId: selectedRfq.id,
          supplierName,
          priceOffer: Number(priceOffer),
          quantityOffer: Number(quantityOffer),
          deliveryDate
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        setSelectedRfq(null);
        setPriceOffer('');
        setQuantityOffer('');
        setDeliveryDate('');
        fetchQuotes();
      } else {
        alert(data.error || "Gửi báo giá thất bại.");
      }
    } catch (err) {
      console.error(err);
      alert("Đã xảy ra lỗi khi gửi báo giá.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendMessage = () => {
    if (!selectedChatRfq) return;
    if (!newMessageText.trim() && !proposedPrice) return;

    const rfqId = selectedChatRfq.id;
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    let text = newMessageText.trim();
    if (proposedPrice) {
      text += ` [Đề xuất giá mới: ${Number(proposedPrice).toLocaleString('vi-VN')}₫/cái]`;
    }

    const supplierMsg: ChatMessage = {
      id: Date.now(),
      sender: 'supplier',
      text: text,
      time: timeNow
    };

    setChatMessages(prev => ({
      ...prev,
      [rfqId]: [...(prev[rfqId] || []), supplierMsg]
    }));

    setNewMessageText('');
    setProposedPrice('');

    // Trigger AI response simulation
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      
      let aiText = `Đại diện VComm Procurement: Chúng tôi đã nhận được phản hồi từ quý đối tác Lix.`;
      if (proposedPrice) {
        const priceNum = Number(proposedPrice);
        if (priceNum <= selectedChatRfq.targetPrice) {
          aiText += ` Tuyệt vời! Mức đề xuất ${priceNum.toLocaleString('vi-VN')}₫/cái nằm trong ngân sách cho phép (Dưới giá mục tiêu tối đa ${selectedChatRfq.targetPrice.toLocaleString('vi-VN')}₫). Quý đối tác hãy nộp báo giá chính thức trên tab 'Báo giá RFQ' để hệ thống tự động ghi nhận và ký số HSM khóa sổ giao dịch.`;
        } else {
          const discountPct = Math.round(((priceNum - selectedChatRfq.targetPrice) / selectedChatRfq.targetPrice) * 100);
          aiText += ` Mức giá đề xuất ${priceNum.toLocaleString('vi-VN')}₫/cái vẫn cao hơn giá trần mục tiêu ${selectedChatRfq.targetPrice.toLocaleString('vi-VN')}₫ khoảng ${discountPct}%. Quý đối tác có thể xem xét giảm thêm hoặc hỗ trợ miễn phí vận chuyển cho đơn hàng này không?`;
        }
      } else {
        aiText += ` Chúng tôi sẽ thảo luận nội bộ với bộ phận SCM và phản hồi sớm nhất về đề xuất này.`;
      }

      const aiMsg: ChatMessage = {
        id: Date.now() + 1,
        sender: 'procurement',
        text: aiText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => ({
        ...prev,
        [rfqId]: [...(prev[rfqId] || []), aiMsg]
      }));
    }, 1500);
  };

  return (
    <section className="supplier-hub-section py-8 px-4 bg-gradient-to-br from-slate-50 to-slate-100 border-b border-slate-200">
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
      `}</style>
      <div className="max-w-7xl mx-auto">
        {/* Header Title with premium badge */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl bg-gradient-to-r from-orange-50 to-orange-100 p-2 rounded-xl text-orange-600 shadow-md">🤝</span>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-slate-800">
                Cổng thông tin Đối tác B2B (Supplier Hub)
              </h2>
              <p className="text-xs text-slate-500 mt-1">Tự động hóa chuỗi cung ứng SCM & Đàm phán trực tuyến</p>
            </div>
          </div>

          {/* Premium tabs */}
          <div className="flex bg-slate-200 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('rfqs')}
              className={`px-4 py-2 rounded-md font-medium text-xs md:text-sm transition-all duration-200 ${
                activeTab === 'rfqs' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              📋 Báo giá RFQ
            </button>
            <button
              onClick={() => setActiveTab('negotiation')}
              className={`px-4 py-2 rounded-md font-medium text-xs md:text-sm transition-all duration-200 ${
                activeTab === 'negotiation' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              💬 Đàm phán B2B
            </button>
            <button
              onClick={() => setActiveTab('scorecard')}
              className={`px-4 py-2 rounded-md font-medium text-xs md:text-sm transition-all duration-200 ${
                activeTab === 'scorecard' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              📊 Bảng điểm KPI
            </button>
          </div>
        </div>

        {/* Tab content area */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 min-h-[400px]">
          
          {/* TAB 1: RFQ LIST & SUBMISSION */}
          {activeTab === 'rfqs' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-800">Yêu cầu báo giá đang chờ</h3>
                <span className="bg-amber-100 text-amber-700 text-[10px] md:text-xs px-3 py-1 rounded-full font-bold">
                  Auto-SCM Sync: Active
                </span>
              </div>

              {loading ? (
                <div className="text-center py-12 text-slate-500">
                  <div className="inline-block w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mb-2" />
                  <div>Đang tải yêu cầu báo giá...</div>
                </div>
              ) : rfqs.length === 0 ? (
                <div className="text-center py-12 text-slate-400 italic">Không có yêu cầu báo giá nào đang chờ.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rfqs.map((rfq) => {
                    const submittedQuote = quotes.find(q => q.rfqId === rfq.id);
                    return (
                      <div key={rfq.id} className="bg-slate-50 rounded-xl border border-slate-200 p-5 flex flex-col justify-between hover:-translate-y-1 transition-transform duration-200 cursor-pointer">
                        <div>
                          <div className="flex justify-between items-center mb-3">
                            <span className="font-bold text-orange-600 text-sm">{rfq.id}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                              rfq.status === 'Chờ báo giá' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {rfq.status}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-800 mb-4 line-clamp-2 h-10">
                            {rfq.productName}
                          </h4>
                          <div className="text-xs text-slate-600 flex flex-col gap-2">
                            <div className="flex justify-between">
                              <span>SKU:</span>
                              <strong className="text-slate-800">{rfq.sku}</strong>
                            </div>
                            <div className="flex justify-between">
                              <span>Số lượng cần:</span>
                              <strong className="text-slate-800">{rfq.quantityNeeded.toLocaleString('vi-VN')}</strong>
                            </div>
                            <div className="flex justify-between">
                              <span>Giá mục tiêu trần:</span>
                              <strong className="text-emerald-600">{rfq.targetPrice.toLocaleString('vi-VN')}₫/cái</strong>
                            </div>
                            <div className="flex justify-between">
                              <span>Hạn báo giá:</span>
                              <strong className="text-red-500">{rfq.deadline}</strong>
                            </div>
                          </div>
                        </div>

                        {submittedQuote ? (
                          <div className="mt-4 p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-center">
                            <span className="text-xs font-bold text-emerald-700 block">✓ Đã báo giá</span>
                            <span className="text-[10px] text-emerald-600 block mt-1">
                              {submittedQuote.priceOffer.toLocaleString('vi-VN')}₫ - {submittedQuote.status}
                            </span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedRfq(rfq)}
                            className="mt-4 w-full bg-slate-800 hover:bg-slate-700 text-white border-none rounded-lg py-2 text-xs md:text-sm font-semibold transition"
                          >
                            Nộp Báo Giá B2B
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: LIVE NEGOTIATION CHAT */}
          {activeTab === 'negotiation' && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-[250px_1fr] gap-6 h-[480px]">
                {/* Left panel: RFQ selector */}
                <div className="border-r border-slate-200 pr-4 flex flex-col gap-2 overflow-y-auto">
                  <h4 className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Chọn đàm phán</h4>
                  {rfqs.map(rfq => (
                    <div
                      key={rfq.id}
                      onClick={() => setSelectedChatRfq(rfq)}
                      className={`p-3 rounded-lg border text-left cursor-pointer transition ${
                        selectedChatRfq?.id === rfq.id 
                          ? 'border-orange-500 bg-orange-50/50' 
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-xs text-slate-700">{rfq.id}</span>
                        <span className="text-[10px] text-slate-500">{rfq.targetPrice.toLocaleString('vi-VN')}₫</span>
                      </div>
                      <div className="text-[11px] text-slate-600 truncate">
                        {rfq.productName}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Right panel: Chat messages */}
                {selectedChatRfq ? (
                  <div className="flex flex-col h-full overflow-hidden">
                    {/* Chat Header */}
                    <div className="pb-3 border-b border-slate-200 flex justify-between items-center">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">Đàm phán cho {selectedChatRfq.id}</h4>
                        <span className="text-xs text-slate-500">{selectedChatRfq.productName}</span>
                      </div>
                      <span className="bg-sky-100 text-sky-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
                        ERP Buyer: Online
                      </span>
                    </div>

                    {/* Chat History */}
                    <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-3">
                      {(chatMessages[selectedChatRfq.id] || []).map(msg => (
                        <div key={msg.id} className={`flex ${msg.sender === 'supplier' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[75%] p-3 rounded-xl shadow-sm text-xs ${
                            msg.sender === 'supplier' 
                              ? 'bg-orange-500 text-white rounded-br-none' 
                              : 'bg-slate-100 text-slate-800 rounded-bl-none'
                          }`}>
                            <div className="leading-relaxed">{msg.text}</div>
                            <span className="text-[9px] opacity-70 float-right mt-1.5">{msg.time}</span>
                          </div>
                        </div>
                      ))}
                      {isTyping && (
                        <div className="flex justify-start">
                          <div className="bg-slate-100 px-4 py-3 rounded-xl flex gap-1 items-center">
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Chat Input panel */}
                    <div className="border-t border-slate-200 pt-3 flex flex-col gap-2">
                      <div className="flex gap-2">
                        <div className="flex border border-slate-300 rounded-lg px-3 py-1.5 bg-slate-50 items-center">
                          <span className="text-xs text-slate-500 font-bold mr-2">Đơn giá mới:</span>
                          <input
                            type="number"
                            placeholder="₫/cái"
                            value={proposedPrice}
                            onChange={(e) => setProposedPrice(e.target.value)}
                            className="border-none bg-transparent w-24 outline-none text-xs text-slate-800"
                          />
                        </div>
                        <span className="self-center text-xs text-slate-400">(Tùy chọn đề xuất giá)</span>
                      </div>
                      
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Nhập tin nhắn đàm phán giá hoặc giao vận..."
                          value={newMessageText}
                          onChange={(e) => setNewMessageText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:border-orange-500"
                        />
                        <button
                          onClick={handleSendMessage}
                          className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-5 rounded-lg transition"
                        >
                          Gửi
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-400 italic text-xs">
                    Chọn một yêu cầu báo giá để bắt đầu đàm phán thương lượng.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: KPI SCORECARD */}
          {activeTab === 'scorecard' && (
            <div>
              <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8">
                {/* Left card: General Info */}
                <div className="bg-slate-900 rounded-2xl p-6 text-white flex flex-col justify-between shadow-md">
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-[10px] bg-orange-500 px-3 py-1 rounded-full font-bold">NHÀ CUNG CẤP VÀNG</span>
                      <span className="text-lg">🌟</span>
                    </div>
                    <h4 className="text-base font-bold">Công ty Dược Mỹ Phẩm Lix</h4>
                    <p className="text-xs text-slate-400 mt-1">Mã đối tác: SUP-001</p>
                  </div>

                  <div className="my-8 text-center">
                    <div className="text-5xl font-black text-orange-500">96.8</div>
                    <div className="text-[11px] text-slate-400 mt-2">Điểm Hiệu Suất Tổng Hợp (Q2/2026)</div>
                  </div>

                  <div className="bg-white/5 rounded-lg p-3 text-xs leading-relaxed text-slate-300">
                    <strong>Đánh giá AI SCM:</strong> Đối tác có năng lực cung ứng cao. Tỷ lệ lỗi cực thấp đạt 0.35%. Khuyến nghị tự động giao quyền ưu tiên nhận RFQ tự động của hệ thống ERP.
                  </div>
                </div>

                {/* Right: Detail KPIs */}
                <div className="flex flex-col gap-6">
                  <h3 className="text-base font-bold text-slate-800">Chỉ số Hiệu suất Chi tiết (KPIs)</h3>
                  
                  {/* KPI 1 */}
                  <div>
                    <div className="flex justify-between mb-2 text-xs">
                      <strong className="text-slate-700">Tỷ lệ giao hàng đúng hạn (On-Time Delivery Rate)</strong>
                      <span className="font-bold text-emerald-600">97.8% <span className="font-normal text-slate-400">(Mục tiêu: &gt;95%)</span></span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '97.8%' }} />
                    </div>
                  </div>

                  {/* KPI 2 */}
                  <div>
                    <div className="flex justify-between mb-2 text-xs">
                      <strong className="text-slate-700">Tỷ lệ sản phẩm lỗi (Quality Defect Rate)</strong>
                      <span className="font-bold text-emerald-600">0.35% <span className="font-normal text-slate-400">(Mục tiêu: &lt;1.0%)</span></span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '96.5%' }} />
                    </div>
                  </div>

                  {/* KPI 3 */}
                  <div>
                    <div className="flex justify-between mb-2 text-xs">
                      <strong className="text-slate-700">Tính cạnh tranh về giá (Price Index Competitiveness)</strong>
                      <span className="font-bold text-sky-600">94.2% <span className="font-normal text-slate-400">(Mục tiêu: &gt;90%)</span></span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-sky-500 rounded-full" style={{ width: '94.2%' }} />
                    </div>
                  </div>

                  {/* KPI 4 */}
                  <div>
                    <div className="flex justify-between mb-2 text-xs">
                      <strong className="text-slate-700">Thời gian phản hồi RFQ (RFQ Response Speed)</strong>
                      <span className="font-bold text-emerald-600">96.0% <span className="font-normal text-slate-400">(Mục tiêu: &gt;90%)</span></span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '96.0%' }} />
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mt-2">
                    <div className="flex gap-2 items-center">
                      <span className="text-base">🚀</span>
                      <span className="text-xs font-bold text-emerald-800">Ưu đãi đối tác Vàng:</span>
                    </div>
                    <p className="text-[11px] text-emerald-700 mt-1.5 leading-relaxed">
                      Lix đang có quyền truy cập sớm vào các đơn hàng lớn. Giảm 50% thời gian khóa thanh toán kế toán trên ERP nhờ tích hợp luồng ký số tự động hóa. Hãy duy trì hiệu năng tốt để tiếp tục nhận các lợi thế từ chuỗi liên kết.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Quote Submission Modal */}
      {selectedRfq && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedRfq(null)}
              className="absolute top-4 right-4 bg-transparent border-none text-lg cursor-pointer text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
            <h3 className="text-base font-bold text-slate-800 mb-1">
              Nộp báo giá cho {selectedRfq.id}
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              {selectedRfq.productName}
            </p>

            <form onSubmit={handleSubmitQuote} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700">Tên nhà cung cấp (B2B Supplier)</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Công ty Dược Mỹ Phẩm Lix"
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-700">Đơn giá báo (VND)</label>
                  <input
                    type="number"
                    required
                    placeholder={`Max: ${selectedRfq.targetPrice}`}
                    value={priceOffer}
                    onChange={(e) => setPriceOffer(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:border-orange-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-700">Số lượng cung ứng</label>
                  <input
                    type="number"
                    required
                    placeholder={`Yêu cầu: ${selectedRfq.quantityNeeded}`}
                    value={quantityOffer}
                    onChange={(e) => setQuantityOffer(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700">Ngày giao hàng dự kiến</label>
                <input
                  type="date"
                  required
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:border-orange-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? "Đang gửi báo giá..." : "Gửi Báo Giá B2B"}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
