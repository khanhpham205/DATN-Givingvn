"use client";
import React from 'react';
import { Shield, Eye, FileText, Clock, Phone, Check } from 'lucide-react';

const PrivacyPolicyPage = () => {
  return (
    <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-white shadow-lg px-6 py-8 rounded-2xl">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-full">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
            Chính sách bảo mật thông tin người dùng
          </h1>
          <p className="text-center text-gray-600 max-w-2xl mx-auto">
            Cam kết bảo vệ thông tin cá nhân theo quy định pháp luật Việt Nam
          </p>
        </div>

        {/* Commitment Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-2xl shadow-lg">
          <h2 className="text-xl font-semibold mb-3">Cam kết bảo mật</h2>
          <p className="text-blue-100 mb-4 leading-relaxed">
            Chúng tôi cam kết bảo vệ thông tin cá nhân của bạn theo đúng quy định của Luật Bảo vệ Dữ liệu Cá nhân Việt Nam (PDPA 2024). 
            Mọi dữ liệu bạn cung cấp chỉ được sử dụng cho mục đích xác minh danh tính (eKYC) và sẽ được bảo mật tuyệt đối. 
            Sau khi xác minh thành công, chúng tôi sẽ xoá toàn bộ ảnh, video nhạy cảm, chỉ lưu lại thông tin cần thiết theo quy định.
          </p>
          <div className="p-3 bg-white/10 rounded-lg">
            <p className="text-sm font-medium">
              ✅ Bạn có quyền yêu cầu xóa dữ liệu cá nhân của mình bất cứ lúc nào.
            </p>
          </div>
        </div>

        {/* Các Section */}
        {[{
          title: "1. Mục đích thu thập thông tin",
          icon: <FileText className="w-5 h-5 text-blue-600" />,
          bg: "bg-blue-50 border-blue-200",
          content: (
            <p className="text-gray-700 leading-relaxed">
              Chúng tôi thu thập dữ liệu cá nhân nhằm xác minh danh tính người dùng thông qua quy trình định danh điện tử (eKYC FPT.AI). 
              Điều này giúp đảm bảo tính bảo mật và minh bạch trong hoạt động.
            </p>
          )
        }, {
          title: "2. Quy trình xác minh danh tính (KYC)",
          icon: <Eye className="w-5 h-5 text-green-600" />,
          bg: "bg-green-50 border-green-200",
          content: (
            <>
              <p className="text-gray-700 mb-3">Người dùng cần cung cấp:</p>
              <ul className="space-y-2">
                <li className="flex items-center text-gray-700">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  Ảnh mặt trước và mặt sau của Căn cước công dân (CCCD)
                </li>
                <li className="flex items-center text-gray-700">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  Video liveness để xác thực danh tính
                </li>
              </ul>
            </>
          )
        }, {
          title: "3. Nguyên tắc bảo mật dữ liệu",
          icon: <Shield className="w-5 h-5 text-purple-600" />,
          bg: "bg-purple-50 border-purple-200",
          content: (
            <div className="space-y-3 text-gray-700">
              <p>• Sau khi xác minh danh tính thành công, chúng tôi chỉ lưu <strong>số CCCD và tên thật</strong> của người dùng.</p>
              <p>• <strong>Xóa toàn bộ</strong> ảnh CCCD và video liveness sau khi hoàn tất quá trình xác thực.</p>
            </div>
          )
        }, {
          title: "4. Cam kết bảo vệ quyền riêng tư",
          icon: <Shield className="w-5 h-5 text-orange-600" />,
          bg: "bg-orange-50 border-orange-200",
          content: (
            <div className="space-y-3 text-gray-700">
              <p>• Dữ liệu người dùng được bảo vệ theo quy định của pháp luật Việt Nam.</p>
              <p>• Không chia sẻ hoặc bán dữ liệu cá nhân cho bên thứ ba.</p>
              <p>• Người dùng có thể yêu cầu truy vấn thông tin cá nhân của mình.</p>
            </div>
          )
        }, {
          title: "5. Thời gian lưu trữ và xóa dữ liệu",
          icon: <Clock className="w-5 h-5 text-red-600" />,
          bg: "bg-red-50 border-red-200",
          content: (
            <div className="space-y-3 text-gray-700">
              <p>• Dữ liệu tối thiểu (tên, số CCCD) được lưu trữ <strong>theo thời hạn pháp luật</strong> để phục vụ mục đích quản lý.</p>
              <p>• Ảnh CCCD và video liveness sẽ bị <strong>xóa ngay</strong> sau khi xác minh thành công.</p>
            </div>
          )
        }, {
          title: "6. Liên hệ hỗ trợ",
          icon: <Phone className="w-5 h-5 text-teal-600" />,
          bg: "bg-teal-50 border-teal-200",
          content: (
            <p className="text-gray-700 leading-relaxed">
              Nếu có bất kỳ câu hỏi hoặc yêu cầu liên quan đến bảo mật thông tin, vui lòng liên hệ chúng tôi qua [Email/Hỗ trợ].
            </p>
          )
        }].map((section, index) => (
          <div key={index} className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex items-center mb-4">
              <div className={`${section.bg} border p-2 rounded-lg mr-4`}>
                {section.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-800">
                {section.title}
              </h3>
            </div>
            {section.content}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
