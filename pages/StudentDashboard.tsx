import React, { useState, useEffect } from 'react';
import { UserSession, ReportType, Report } from '../types';
import { mockApi } from '../services/mockApi';
import { TEACHERS } from '../constants';
import { Chatbot } from './Chatbot';

interface StudentDashboardProps {
  user: UserSession;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'HOME' | 'CHAT' | 'FORUM' | 'CONTACT'>('HOME');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [reportContent, setReportContent] = useState('');
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    if (user.student) {
      const data = await mockApi.getReports(user.student.id);
      setReports(data);
    }
  };

  const handleEmergency = () => {
    if (!navigator.geolocation) {
      alert('Thiết bị không hỗ trợ định vị');
      return;
    }
    setIsEmergencyActive(true);
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      const location = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
      
      await mockApi.submitReport(user.student || null, "KHẨN CẤP: Cần hỗ trợ ngay!", ReportType.EMERGENCY, location);
      
      setNotification("⚠️ ĐÃ GỬI TÍN HIỆU KHẨN CẤP!");
      setTimeout(() => {
        setIsEmergencyActive(false);
        setNotification(null);
        loadReports();
      }, 3000);
    });
  };

  const handleSubmitPost = async () => {
    if (!reportContent.trim()) return;
    
    const author = isAnonymous ? null : user.student || null;
    const type = activeTab === 'FORUM' ? ReportType.COUNSELING : ReportType.BULLYING;
    
    await mockApi.submitReport(author, reportContent, type);
    
    setReportContent('');
    loadReports();
    setNotification("Đã gửi thành công! Chờ phản hồi nhé.");
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full bg-[#EAF6FF]">
      {/* Emergency Overlay */}
      {isEmergencyActive && (
        <div className="fixed inset-0 bg-red-500 z-[60] flex flex-col items-center justify-center text-white animate-pulse">
          <div className="bg-white p-4 rounded-full mb-6">
             <svg className="w-20 h-20 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <h1 className="text-3xl font-bold uppercase tracking-widest">Đang Gửi SOS</h1>
          <p className="mt-2 text-lg opacity-90">Giữ nguyên vị trí của bạn...</p>
        </div>
      )}

      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-2xl shadow-xl z-50 font-bold flex items-center animate-bounce">
          <span className="mr-2">✅</span> {notification}
        </div>
      )}

      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Welcome Banner */}
        {activeTab === 'HOME' && (
          <div className="p-6 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-lg text-center relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 to-purple-400"></div>
               <h2 className="text-2xl font-bold text-gray-800 mb-1">Chào mừng bạn, {user.student?.name}! 👋</h2>
               <p className="text-gray-500 text-sm">Hãy cùng nhau xây dựng môi trường học đường an toàn nhé.</p>
            </div>

            {/* Main Action Buttons (Pastel Theme) */}
            <div className="space-y-4">
               <button
                  onClick={handleEmergency}
                  className="w-full bg-[#FF6B6B] hover:bg-[#ff5252] text-white p-5 rounded-3xl shadow-lg transform hover:scale-[1.02] transition-all flex items-center justify-between group"
               >
                  <div className="flex items-center">
                    <div className="bg-white/20 p-3 rounded-2xl mr-4">
                       <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                    </div>
                    <div className="text-left">
                       <h3 className="text-xl font-bold">Báo cáo khẩn cấp</h3>
                       <p className="text-white/80 text-xs">Nhấn khi gặp nguy hiểm ngay lập tức</p>
                    </div>
                  </div>
                  <div className="bg-white/20 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                     <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </div>
               </button>

               <button
                  onClick={() => setActiveTab('FORUM')}
                  className="w-full bg-[#FF9F43] hover:bg-[#feca57] text-white p-5 rounded-3xl shadow-lg transform hover:scale-[1.02] transition-all flex items-center justify-between group"
               >
                  <div className="flex items-center">
                    <div className="bg-white/20 p-3 rounded-2xl mr-4">
                       <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                    </div>
                    <div className="text-left">
                       <h3 className="text-xl font-bold">Báo cáo vụ việc</h3>
                       <p className="text-white/80 text-xs">Gửi thông tin bạo lực hoặc cần hỗ trợ</p>
                    </div>
                  </div>
                   <div className="bg-white/20 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                     <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </div>
               </button>

               <button
                  onClick={() => setActiveTab('FORUM')}
                  className="w-full bg-[#1DD1A1] hover:bg-[#10ac84] text-white p-5 rounded-3xl shadow-lg transform hover:scale-[1.02] transition-all flex items-center justify-between group"
               >
                   <div className="flex items-center">
                    <div className="bg-white/20 p-3 rounded-2xl mr-4">
                       <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </div>
                    <div className="text-left">
                       <h3 className="text-xl font-bold">Ý kiến của em</h3>
                       <p className="text-white/80 text-xs">Hòm thư góp ý, gửi tâm tư tới thầy cô</p>
                    </div>
                  </div>
                   <div className="bg-white/20 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                     <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </div>
               </button>
            </div>

            {/* Contact Info Mini */}
            <div className="mt-6 text-center">
               <button onClick={() => setActiveTab('CONTACT')} className="text-gray-500 text-sm font-medium hover:text-blue-500 flex items-center justify-center mx-auto">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  Liên hệ với giáo viên
               </button>
            </div>
          </div>
        )}

        {activeTab === 'CHAT' && (
          <div className="h-[calc(100vh-150px)] p-2">
             <Chatbot />
          </div>
        )}

        {activeTab === 'CONTACT' && (
           <div className="p-6 space-y-4">
              <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Liên hệ Giáo viên</h2>
              {TEACHERS.map((t, idx) => (
                <div key={idx} className="bg-white p-5 rounded-2xl shadow-md flex items-center justify-between">
                  <div className="flex items-center">
                     <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-2xl mr-4">
                        🧑‍🏫
                     </div>
                     <div>
                        <h3 className="font-bold text-lg text-gray-800">{t.name}</h3>
                        <p className="text-sm text-gray-500">Tư vấn tâm lý</p>
                        {/* Email hidden as per request */}
                     </div>
                  </div>
                  <a href={`tel:${t.phone}`} className="bg-green-500 hover:bg-green-600 text-white p-3 rounded-full shadow transition-all transform hover:scale-110">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  </a>
                </div>
              ))}
              <p className="text-center text-xs text-red-400 mt-4 font-medium">
                *Chỉ có thể liên hệ với 2 số điện thoại trên.
              </p>
              <button onClick={() => setActiveTab('HOME')} className="w-full text-center text-gray-500 mt-8">Quay lại</button>
           </div>
        )}

        {activeTab === 'FORUM' && (
          <div className="p-6 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-lg border-2 border-pink-100 relative">
              <div className="flex justify-between items-start mb-4">
                 <h2 className="font-bold text-xl text-gray-800 flex items-center">
                   <span className="text-2xl mr-2">💌</span> Ý kiến của em
                 </h2>
                 <button 
                    onClick={() => setIsAnonymous(!isAnonymous)}
                    className={`flex items-center px-3 py-1.5 rounded-full text-xs font-bold transition-all ${isAnonymous ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-500'}`}
                 >
                    {isAnonymous ? '🙈 Ẩn danh' : '😎 Công khai'}
                 </button>
              </div>

              <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg mb-4 text-xs text-blue-800 flex items-center">
                 <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                 Thông tin được bảo mật tuyệt đối giữa bạn, giáo viên và quản lý. Không chia sẻ cho người thứ 4.
              </div>
              
              <div className="bg-[#FEF9E7] rounded-xl p-4 mb-4 relative border border-[#F5E6CA]">
                <div className="absolute -top-2 -left-2 w-8 h-8 bg-red-400 rounded-full opacity-20"></div>
                 <textarea
                  value={reportContent}
                  onChange={(e) => setReportContent(e.target.value)}
                  placeholder="Hãy bắt đầu viết ra ý kiến của mình với thầy cô nhé..."
                  className="w-full h-40 bg-transparent border-none focus:ring-0 outline-none text-gray-700 text-base resize-none placeholder-gray-400 font-medium"
                />
                <div className="text-right text-xs text-gray-400 mt-2 italic">
                   Thứ {new Date().getDay() + 1}, ngày {new Date().getDate()} tháng {new Date().getMonth() + 1} năm {new Date().getFullYear()}
                </div>
              </div>
              
              <button
                onClick={handleSubmitPost}
                className="w-full bg-[#FF9F43] hover:bg-[#feca57] text-white font-bold py-3 rounded-xl shadow-md transform active:scale-95 transition-all"
              >
                Gửi Thư Ngay
              </button>
            </div>
            
            {/* History List */}
             <div className="space-y-4">
                <h3 className="font-bold text-gray-700 ml-2">Các thư đã gửi</h3>
                {reports.length === 0 && <p className="text-center text-gray-400 italic">Chưa có thư nào.</p>}
                {reports.map(r => (
                   <div key={r.id} className="bg-white rounded-2xl p-4 shadow-sm border-l-4 border-blue-400">
                      <div className="flex justify-between items-start">
                         <span className="text-xs text-gray-400">{new Date(r.timestamp).toLocaleDateString()}</span>
                         {r.type === ReportType.EMERGENCY && <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded font-bold">Khẩn cấp</span>}
                      </div>
                      <p className="text-gray-800 font-medium mt-1">{r.content}</p>
                      
                      {/* Replies */}
                      {r.replies.length > 0 ? (
                        <div className="mt-3 bg-blue-50 rounded-xl p-3 text-sm">
                           {r.replies.map(rep => (
                             <div key={rep.id}>
                                <span className="font-bold text-blue-600">Thầy Cô trả lời: </span>
                                <span className="text-gray-700">{rep.content}</span>
                             </div>
                           ))}
                        </div>
                      ) : (
                        <p className="text-xs text-gray-400 mt-2 italic flex items-center">
                           <span className="w-2 h-2 bg-gray-300 rounded-full mr-1"></span>
                           Câu trả lời sẽ xuất hiện tại đây...
                        </p>
                      )}
                   </div>
                ))}
             </div>
          </div>
        )}
      </div>

      {/* Clean Mobile Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-2xl flex justify-around py-3 z-40 rounded-t-3xl">
        <button 
          onClick={() => setActiveTab('HOME')}
          className={`flex flex-col items-center px-4 transition-colors ${activeTab === 'HOME' ? 'text-blue-600' : 'text-gray-300'}`}
        >
          <svg className="w-7 h-7" fill={activeTab === 'HOME' ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
        </button>
        
        <button 
          onClick={() => setActiveTab('CHAT')}
          className="relative -top-8 bg-gradient-to-r from-blue-500 to-cyan-400 p-4 rounded-full shadow-lg text-white transform hover:scale-105 transition-all border-4 border-[#EAF6FF]"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        </button>
        
        <button 
          onClick={() => setActiveTab('FORUM')}
          className={`flex flex-col items-center px-4 transition-colors ${activeTab === 'FORUM' ? 'text-blue-600' : 'text-gray-300'}`}
        >
          <svg className="w-7 h-7" fill={activeTab === 'FORUM' ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
        </button>
      </div>
    </div>
  );
};
