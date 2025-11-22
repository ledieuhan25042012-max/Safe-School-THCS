import React, { useState, useEffect } from 'react';
import { mockApi } from '../services/mockApi';
import { Report, ReportType, UserSession } from '../types';
import { Chatbot } from './Chatbot';

interface AdminDashboardProps {
  userSession: UserSession;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ userSession }) => {
  const [reports, setReports] = useState<Report[]>([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalReports: 0, emergencyCount: 0, counselingCount: 0, resolvedCount: 0 });
  const [replyContent, setReplyContent] = useState<{ [key: string]: string }>({});
  const [activeTab, setActiveTab] = useState<'REPORTS' | 'STATS' | 'AI_MODE'>('REPORTS');

  const isManager = userSession.role === 'ADMIN';
  const isTeacher = userSession.role === 'TEACHER';

  useEffect(() => {
    const fetchData = async () => {
      const r = await mockApi.getReports();
      const s = await mockApi.getStats();
      setReports(r);
      setStats(s);
    };
    fetchData();
    const interval = setInterval(fetchData, 5000); // Poll for updates
    return () => clearInterval(interval);
  }, []);

  const handleReply = async (reportId: string) => {
    const content = replyContent[reportId];
    if (!content) return;
    
    const author = isManager ? 'Admin' : 'Teacher';
    await mockApi.resolveReport(reportId, content, author);
    
    const updatedReports = await mockApi.getReports();
    setReports(updatedReports);
    setReplyContent(prev => ({...prev, [reportId]: ''}));
  };

  // Manager Default View: Stats
  if (isManager && activeTab === 'REPORTS') setActiveTab('STATS');

  return (
    <div className="max-w-6xl mx-auto p-4 bg-gray-50 min-h-full">
      {/* Navigation Tabs */}
      <div className="flex space-x-4 mb-6">
        {isManager && (
           <button
            onClick={() => setActiveTab('STATS')}
            className={`px-6 py-2 rounded-full font-bold transition-all ${activeTab === 'STATS' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-gray-600'}`}
          >
            📊 Thống Kê Số Liệu
          </button>
        )}
        <button
          onClick={() => setActiveTab('REPORTS')}
          className={`px-6 py-2 rounded-full font-bold transition-all ${activeTab === 'REPORTS' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-gray-600'}`}
        >
          📝 Quản Lý Báo Cáo {reports.filter(r => !r.isResolved && r.replies.length === 0).length > 0 && <span className="bg-red-500 text-white rounded-full px-2 text-xs ml-2">New</span>}
        </button>
        {isTeacher && (
          <button
            onClick={() => setActiveTab('AI_MODE')}
            className={`px-6 py-2 rounded-full font-bold transition-all ${activeTab === 'AI_MODE' ? 'bg-purple-600 text-white shadow-lg' : 'bg-white text-gray-600'}`}
          >
            🤖 Chế độ Robot AI
          </button>
        )}
      </div>

      {/* STATS VIEW (Manager) */}
      {activeTab === 'STATS' && (
        <div className="animate-fadeIn">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Phân tích dữ liệu tuần...</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
             {/* Customized Cards for prompt requirement */}
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl shadow-lg text-white">
              <p className="opacity-80 text-sm mb-1">Tổng người dùng</p>
              <p className="text-4xl font-bold">{stats.totalUsers}</p>
              <div className="mt-4 h-2 bg-blue-400 rounded-full overflow-hidden">
                 <div className="h-full bg-white opacity-30 w-[80%]"></div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-pink-500 to-red-500 p-6 rounded-2xl shadow-lg text-white">
               <div className="flex justify-between items-start">
                 <div>
                    <p className="opacity-80 text-sm mb-1">Vụ việc báo cáo</p>
                    <p className="text-4xl font-bold">{stats.totalReports}</p>
                 </div>
                 <div className="text-right">
                    <p className="text-xs opacity-70">Khẩn cấp</p>
                    <p className="text-xl font-bold text-yellow-300">{stats.emergencyCount}</p>
                 </div>
               </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-6 rounded-2xl shadow-lg text-white">
              <p className="opacity-80 text-sm mb-1">Hiệu quả giải quyết</p>
              <p className="text-4xl font-bold">{(stats.resolvedCount / (stats.totalReports || 1) * 100).toFixed(0)}%</p>
              <p className="text-xs mt-2 opacity-80">Đã phản hồi {stats.resolvedCount} tin nhắn</p>
            </div>
          </div>

          {/* Charts Representation (Mock Visuals) */}
          <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">
             <h3 className="font-bold text-gray-700 mb-4">Biểu đồ hoạt động</h3>
             <div className="flex items-end space-x-4 h-48 pb-2 border-b border-gray-200">
                <div className="w-1/4 bg-blue-200 rounded-t-lg hover:bg-blue-300 transition-all relative group" style={{height: '40%'}}>
                   <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100">Tìm robot</div>
                </div>
                <div className="w-1/4 bg-green-200 rounded-t-lg hover:bg-green-300 transition-all relative group" style={{height: '60%'}}>
                   <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100">Ý kiến</div>
                </div>
                <div className="w-1/4 bg-yellow-200 rounded-t-lg hover:bg-yellow-300 transition-all relative group" style={{height: '20%'}}>
                   <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100">Vụ việc</div>
                </div>
                <div className="w-1/4 bg-purple-200 rounded-t-lg hover:bg-purple-300 transition-all relative group" style={{height: '30%'}}>
                   <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100">Liên hệ</div>
                </div>
             </div>
             <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span className="w-1/4 text-center">Chat AI</span>
                <span className="w-1/4 text-center">Góp ý</span>
                <span className="w-1/4 text-center">Báo cáo</span>
                <span className="w-1/4 text-center">Liên hệ</span>
             </div>
          </div>

          <div className="bg-yellow-50 p-6 rounded-2xl border border-yellow-200">
             <h3 className="font-bold text-yellow-800 mb-2">Đánh giá rủi ro tuần này</h3>
             <p className="text-yellow-700 text-sm">Mức độ nguy cơ: <span className="font-bold">{stats.emergencyCount > 0 ? 'CAO' : 'THẤP'}</span></p>
             <p className="text-yellow-700 text-sm mt-1">Vấn đề nổi bật: Áp lực học tập, Mối quan hệ bạn bè.</p>
          </div>
        </div>
      )}

      {/* REPORTS VIEW (Teacher/Admin) */}
      {activeTab === 'REPORTS' && (
        <div className="animate-fadeIn space-y-6">
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
             <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
               <h2 className="font-bold text-gray-700">Hộp thư đến</h2>
               <span className="bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full">{reports.length} tin nhắn</span>
             </div>
             
             <div className="divide-y divide-gray-100">
               {reports.map(report => (
                 <div key={report.id} className={`p-6 hover:bg-blue-50 transition-colors ${report.type === ReportType.EMERGENCY ? 'bg-red-50 border-l-4 border-red-500' : ''}`}>
                    <div className="flex justify-between mb-2">
                       <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                            report.type === ReportType.EMERGENCY ? 'bg-red-500 text-white' : 'bg-blue-100 text-blue-600'
                          }`}>
                            {report.type === ReportType.EMERGENCY ? 'KHẨN CẤP' : report.type === ReportType.BULLYING ? 'VỤ VIỆC' : 'GÓP Ý'}
                          </span>
                          <span className="font-bold text-gray-800">{report.studentName}</span>
                          {report.studentId && <span className="text-gray-400 text-xs">({report.studentId})</span>}
                       </div>
                       <span className="text-gray-400 text-xs">{new Date(report.timestamp).toLocaleString()}</span>
                    </div>
                    
                    <p className="text-gray-700 mb-4">{report.content}</p>
                    {report.location && (
                       <div className="mb-4 inline-flex items-center bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold">
                          📍 Vị trí: {report.location}
                       </div>
                    )}

                    {/* Reply Section */}
                    <div className="bg-white border border-gray-200 rounded-xl p-4">
                       {report.replies.map(rep => (
                          <div key={rep.id} className="mb-2 text-sm text-gray-600 pb-2 border-b border-gray-100 last:border-0">
                             <span className="font-bold text-blue-600">{rep.author}:</span> {rep.content}
                          </div>
                       ))}
                       
                       <div className="flex gap-2 mt-3">
                          <input 
                            type="text" 
                            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none"
                            placeholder="Nhập câu trả lời của giáo viên..."
                            value={replyContent[report.id] || ''}
                            onChange={(e) => setReplyContent({...replyContent, [report.id]: e.target.value})}
                          />
                          <button 
                            onClick={() => handleReply(report.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors"
                          >
                            Gửi
                          </button>
                       </div>
                    </div>
                 </div>
               ))}
             </div>
          </div>
        </div>
      )}

      {/* AI MODE (Teacher) */}
      {activeTab === 'AI_MODE' && (
        <div className="bg-white rounded-2xl shadow-lg p-6 border-4 border-purple-200">
           <div className="text-center mb-6">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center text-4xl text-white mx-auto mb-2">🤖</div>
              <h2 className="text-xl font-bold text-purple-800">Chế độ Nhí Nhố AI</h2>
              <p className="text-gray-500">Thầy cô đang trải nghiệm giao diện hỗ trợ tự động của Robot.</p>
           </div>
           <div className="h-[500px] border rounded-xl overflow-hidden">
              <Chatbot />
           </div>
        </div>
      )}
    </div>
  );
};
