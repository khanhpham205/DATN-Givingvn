'use client';
import React, { useState } from 'react';
import {
    Shield,
    Lock,
    Eye,
    Users,
    FileText,
    Mail,
    Phone,
    CheckCircle,
    AlertCircle,
} from 'lucide-react';

interface PolicySection {
    id: string;
    title: string;
    icon: React.ReactNode;
    content: string[];
}

const PrivacyPolicy: React.FC = () => {
    const [activeSection, setActiveSection] = useState<string>('purpose');

    const policySections: PolicySection[] = [
        {
            id: 'purpose',
            title: '1. Mục đích thu thập thông tin',
            icon: <FileText className="w-6 h-6" />,
            content: [
                'Chúng tôi thu thập thông tin cá nhân nhằm phục vụ hoạt động xác minh danh tính, quản lý tài khoản, và hỗ trợ các chiến dịch từ thiện.',
                'Việc thu thập thông tin được thực hiện một cách minh bạch và có mục đích cụ thể để đảm bảo trải nghiệm tốt nhất cho người dùng.',
            ],
        },
        {
            id: 'types',
            title: '2. Loại thông tin được thu thập',
            icon: <Users className="w-6 h-6" />,
            content: [
                'Thông tin cá nhân: Họ tên, email, số điện thoại, địa chỉ (nếu cần thiết)',
                'Thông tin tài khoản: Ảnh đại diện, lịch sử hoạt động',
                'Thông tin đóng góp: Số tiền ủng hộ, phương thức thanh toán, mã giao dịch',
                'Thông tin bảo mật: Lịch sử truy cập, chính sách bảo vệ thông tin',
            ],
        },
        {
            id: 'processing',
            title: '3. Cách xử lý và lưu trữ thông tin',
            icon: <Lock className="w-6 h-6" />,
            content: [
                'Mật khẩu sẽ được mã hóa và không thể xem trực tiếp',
                'Dữ liệu người dùng sẽ được bảo vệ theo quy định của pháp luật',
                'Hình ảnh/video xác thực sẽ bị xóa sau khi hoàn tất KYC, chỉ lưu số CCCD và tên thật',
                'Thông tin thanh toán được lưu trữ an toàn, không công khai cho bên thứ ba',
            ],
        },
        {
            id: 'rights',
            title: '4. Quyền của người dùng',
            icon: <CheckCircle className="w-6 h-6" />,
            content: [
                'Truy vấn thông tin cá nhân và yêu cầu chỉnh sửa',
                'Yêu cầu xóa thông tin nếu không tham gia hoạt động có ràng buộc trách nhiệm',
                'KOL phải duy trì thông tin tối thiểu theo quy định',
                'Quản lý quyền riêng tư bằng cách thiết lập mức độ công khai của tài khoản',
            ],
        },
        {
            id: 'sharing',
            title: '5. Chia sẻ dữ liệu với bên thứ ba',
            icon: <Shield className="w-6 h-6" />,
            content: [
                'Chúng tôi không bán hoặc chia sẻ dữ liệu cá nhân với bên thứ ba nếu không có sự đồng ý của người dùng',
                'Các bên liên kết (ví MoMo, VNPay) chỉ nhận thông tin cần thiết để xử lý thanh toán',
                'Mọi chia sẻ thông tin đều được thực hiện trong khuôn khổ pháp luật và với sự đồng ý của người dùng',
            ],
        },
        {
            id: 'protection',
            title: '6. Cách bảo vệ quyền riêng tư',
            icon: <Eye className="w-6 h-6" />,
            content: [
                'Mã hóa dữ liệu giúp bảo vệ thông tin nhạy cảm',
                'Kiểm soát truy cập: Chỉ những người có thẩm quyền mới được truy cập dữ liệu',
                'Giám sát và báo cáo: Hệ thống tự động theo dõi và phát hiện hành vi bất thường',
                'Cập nhật bảo mật thường xuyên để đảm bảo an toàn tối đa',
            ],
        },
        {
            id: 'contact',
            title: '7. Liên hệ hỗ trợ',
            icon: <Mail className="w-6 h-6" />,
            content: [
                'Nếu bạn có bất kỳ câu hỏi nào liên quan đến quyền riêng tư, vui lòng liên hệ với chúng tôi',
                'Email hỗ trợ: nhathuy16122005@gmail.com',
                'Hotline: 1900-9009',
                'Chúng tôi cam kết phản hồi trong vòng 24 giờ làm việc',
            ],
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50  to-purple-50">
            {/* Header */}
            <header className=" via-white to-purple-50 py-6 flex justify-center border-b border-gray-100">
                <div className="w-full max-w-4xl px-4">
                    <div className="bg-white rounded-2xl shadow-lg px-6 py-6">
                        <div className="flex items-center space-x-4">
                            <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg">
                                <Shield className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Chính sách Quyền Riêng Tư</h1>
                                <p className="text-gray-600 mt-1">Bảo vệ thông tin cá nhân của bạn là ưu tiên hàng đầu</p>
                            </div>
                        </div>
                    </div>
                </div>
            </header>



            {/* Main Content */}
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-8">
                            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Mục lục</h3>
                                <nav className="space-y-2">
                                    {policySections.map((section) => (
                                        <button
                                            key={section.id}
                                            onClick={() => setActiveSection(section.id)}
                                            className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center space-x-3 ${activeSection === section.id
                                                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg transform scale-105'
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                                }`}
                                        >
                                            <span
                                                className={activeSection === section.id ? 'text-white' : 'text-gray-400'}
                                            >
                                                {section.icon}
                                            </span>
                                            <span className="text-sm font-medium">
                                                {section.title.split('.')[1]?.trim()}
                                            </span>
                                        </button>
                                    ))}
                                </nav>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="lg:col-span-3">
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                            {/* Banner */}
                            <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-6 text-white">
                                <div className="flex items-center space-x-3">
                                    <AlertCircle className="w-6 h-6" />
                                    <div>
                                        <h2 className="text-xl font-semibold">Thông báo quan trọng</h2>
                                        <p className="text-blue-100 mt-1">
                                            Chính sách này có hiệu lực từ ngày cập nhật mới nhất
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Section Content */}
                            <div className="p-8">
                                {policySections.map((section) => (
                                    <div
                                        key={section.id}
                                        className={`transition-all duration-500 ${activeSection === section.id ? 'block' : 'hidden'
                                            }`}
                                    >
                                        <div className="flex items-center space-x-4 mb-6">
                                            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl shadow-lg">
                                                <span className="text-white">{section.icon}</span>
                                            </div>
                                            <h2 className="text-2xl font-bold text-gray-900">{section.title}</h2>
                                        </div>

                                        <div className="space-y-4">
                                            {section.content.map((paragraph, index) => (
                                                <div
                                                    key={index}
                                                    className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:shadow-md transition-shadow duration-200"
                                                >
                                                    <div className="flex items-start space-x-3">
                                                        <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                                                        <p className="text-gray-700 leading-relaxed">{paragraph}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {section.id === 'contact' && (
                                            <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
                                                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                                    Thông tin liên hệ
                                                </h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="flex items-center space-x-3 p-3 bg-white rounded-lg shadow-sm">
                                                        <Mail className="w-5 h-5 text-blue-500" />
                                                        <span className="text-gray-700">nhathuy16122005@gmail.com</span>
                                                    </div>
                                                    <div className="flex items-center space-x-3 p-3 bg-white rounded-lg shadow-sm">
                                                        <Phone className="w-5 h-5 text-purple-500" />
                                                        <span className="text-gray-700">1900-9009</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Navigation */}
                        <div className="flex justify-between mt-8">
                            <button
                                onClick={() => {
                                    const currentIndex = policySections.findIndex((s) => s.id === activeSection);
                                    if (currentIndex > 0) {
                                        setActiveSection(policySections[currentIndex - 1].id);
                                    }
                                }}
                                disabled={policySections.findIndex((s) => s.id === activeSection) === 0}
                                className="flex items-center space-x-2 px-8 py-3.5 bg-white border border-gray-200 rounded-full shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span>← Trước</span>
                            </button>

                            <button
                                onClick={() => {
                                    const currentIndex = policySections.findIndex((s) => s.id === activeSection);
                                    if (currentIndex < policySections.length - 1) {
                                        setActiveSection(policySections[currentIndex + 1].id);
                                    }
                                }}
                                disabled={policySections.findIndex((s) => s.id === activeSection) === policySections.length - 1}
                                className="flex items-center space-x-2 px-8 py-3.5 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span>Tiếp →</span>
                            </button>
                        </div>


                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-8 mt-16">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <div className="flex items-center justify-center space-x-3 mb-4">
                        <Shield className="w-6 h-6 text-blue-400" />
                        <span className="text-lg font-semibold">Chính sách Quyền Riêng Tư</span>
                    </div>
                    <p className="text-gray-400">
                        Cập nhật lần cuối: {new Date().toLocaleDateString('vi-VN')} | Bảo vệ thông tin cá nhân
                        là cam kết của chúng tôi
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default PrivacyPolicy;
