import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, HeadphonesIcon, HelpCircle, FileText, MessageSquare, Phone, X, Send, User as UserIcon } from "lucide-react";
import { sendChatMessageERP } from "../services/erp";
import { useAppContext } from "../context/AppContext";

interface ChatMessage {
    id: string;
    sender: "user" | "system";
    text: string;
    timestamp: Date;
}

const SupportCenter = () => {
    const navigate = useNavigate();
    const { user } = useAppContext();
    const [showChat, setShowChat] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleOpenChat = () => {
        setShowChat(true);
        if (messages.length === 0) {
            setMessages([
                {
                    id: Date.now().toString(),
                    sender: "system",
                    text: "Chào bạn, đây là tổng đài tự động của VComm CSKH. Tôi có thể giúp gì cho bạn?",
                    timestamp: new Date()
                }
            ]);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            sender: "user",
            text: inputText,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInputText("");
        setIsTyping(true);

        const replyText = await sendChatMessageERP(user?.uid || "anonymous", userMsg.text);

        const systemMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            sender: "system",
            text: replyText,
            timestamp: new Date()
        };

        setIsTyping(false);
        setMessages(prev => [...prev, systemMsg]);
    };

    return (
        <div className="bg-gray-50 min-h-[60vh] md:py-4">
            {showChat ? (
                <div className="flex flex-col h-[calc(100vh-60px)] md:max-w-2xl mx-auto bg-gray-50 relative z-40">
                    <div className="bg-white p-4 flex items-center shadow-sm z-10 border-b border-gray-100 flex-shrink-0">
                        <button onClick={() => setShowChat(false)} className="text-gray-500 hover:bg-gray-100 p-2 rounded-full mr-2">
                            <ArrowLeft size={20} />
                        </button>
                        <div className="flex-1">
                            <h3 className="font-bold text-gray-800">VComm Hỗ Trợ</h3>
                            <div className="text-xs text-green-500 font-medium flex items-center gap-1">
                                <span className="w-2 h-2 bg-green-500 rounded-full inline-block"></span> Đang hoạt động
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.sender === 'system' && (
                                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center mr-2 flex-shrink-0 text-[#ee4d2d]">
                                        <HeadphonesIcon size={16} />
                                    </div>
                                )}
                                <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${msg.sender === 'user' ? 'bg-[#ee4d2d] text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none shadow-sm'}`}>
                                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                                    <p className={`text-[10px] mt-1 text-right ${msg.sender === 'user' ? 'text-white/80' : 'text-gray-400'}`}>
                                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                                {msg.sender === 'user' && (
                                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center ml-2 flex-shrink-0 text-gray-500">
                                        <UserIcon size={16} />
                                    </div>
                                )}
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center mr-2 flex-shrink-0 text-[#ee4d2d]">
                                    <HeadphonesIcon size={16} />
                                </div>
                                <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none px-4 py-3 flex gap-1 shadow-sm">
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={handleSendMessage} className="bg-white p-3 border-t border-gray-200 flex items-center gap-2 shadow-[0_-2px_10px_rgba(0,0,0,0.02)] flex-shrink-0">
                        <input 
                            type="text" 
                            className="flex-1 bg-gray-100 rounded-full px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-[#ee4d2d]"
                            placeholder="Nhập thông tin tại đây..."
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            autoFocus
                        />
                        <button 
                            type="submit" 
                            disabled={!inputText.trim() || isTyping}
                            className="bg-[#ee4d2d] text-white w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-50 disabled:bg-gray-300 transition-colors shrink-0"
                        >
                            <Send size={18} className="-ml-0.5" />
                        </button>
                    </form>
                </div>
            ) : (
                <>
                    <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                        <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                            <ArrowLeft size={24} />
                        </button>
                        <h1 className="text-lg font-medium text-gray-800 flex-1">Trung tâm hỗ trợ</h1>
                    </div>

                    <div className="md:max-w-2xl mx-auto px-2 md:px-0 mt-4 space-y-4 flex-1">
                        <div className="bg-gradient-to-r from-orange-400 to-[#ee4d2d] p-6 rounded-sm shadow-sm text-white text-center">
                            <HeadphonesIcon size={48} className="mx-auto mb-3 opacity-90" />
                            <h2 className="text-xl font-bold mb-1">Xin chào, chúng tôi có thể giúp gì cho bạn?</h2>
                            <p className="text-sm opacity-90">Tìm kiếm câu trả lời nhanh chóng ngay dưới đây</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div 
                                className="bg-white p-4 rounded-sm shadow-sm text-center flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[#ee4d2d] border border-transparent transition"
                                onClick={handleOpenChat}
                            >
                                <MessageSquare size={28} className="text-[#ee4d2d]" />
                                <span className="text-sm font-medium text-gray-700">Chat với CSKH</span>
                                <span className="text-xs text-gray-500">Thứ 2 - CN (8h-22h)</span>
                            </div>
                            <div className="bg-white p-4 rounded-sm shadow-sm text-center flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[#ee4d2d] border border-transparent transition">
                                <Phone size={28} className="text-[#ee4d2d]" />
                                <span className="text-sm font-medium text-gray-700">Gọi Hotline</span>
                                <span className="text-xs text-[#ee4d2d] font-bold">1900 1000</span>
                            </div>
                        </div>

                        <div className="bg-white rounded-sm shadow-sm p-4">
                            <h3 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-3 flex items-center gap-2">
                                <HelpCircle size={18} className="text-[#ee4d2d]" /> Câu hỏi thường gặp
                            </h3>
                            <ul className="space-y-0 text-sm">
                                {[
                                    "Làm sao để theo dõi đơn hàng?",
                                    "Chính sách Trả hàng và Hoàn tiền",
                                    "Làm sao để áp dụng mã giảm giá?",
                                    "Câu hỏi về Ví VComm Pay",
                                    "Thay đổi địa chỉ nhận hàng như thế nào?"
                                ].map((question, i) => (
                                    <li key={i} className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0 hover:text-[#ee4d2d] cursor-pointer text-gray-700">
                                        <FileText size={16} className="text-gray-400" />
                                        {question}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default SupportCenter;
