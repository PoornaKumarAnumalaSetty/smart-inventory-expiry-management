import { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Book, Video, MessageCircle } from 'lucide-react';

export default function Help() {
    const [openFaq, setOpenFaq] = useState(null);

    const faqs = [
        {
            question: 'How do I add items to my inventory?',
            answer: 'Click the "Add Item" button on the Inventory page, fill in the item details (name, category, quantity, expiry date, etc.), and click "Add Item". You can also import multiple items using CSV.'
        },
        {
            question: 'How does expiry tracking work?',
            answer: 'Items are automatically tracked based on their expiry date. You\'ll receive notifications when items are expiring within 7 days. The dashboard shows color-coded indicators: green for fresh items (>30 days), yellow for expiring soon (1-7 days), and red for expired items.'
        },
        {
            question: 'Can I import items from a spreadsheet?',
            answer: 'Yes! Go to Import/Export page, download the CSV template, fill it with your items, and upload it. You can preview and map columns before importing.'
        },
        {
            question: 'How do I use the barcode scanner?',
            answer: 'Click the barcode icon when adding/editing items, allow camera access, and scan the product barcode. The system will look up the item if it exists in your inventory.'
        },
        {
            question: 'What is waste forecasting?',
            answer: 'Waste forecasting predicts potential waste based on items expiring in the next 30 days. It calculates both quantity and monetary value, helping you plan consumption and reduce waste.'
        },
        {
            question: 'How do I download reports?',
            answer: 'On the Dashboard, click "Download PDF Report" to generate a comprehensive inventory report with all items, expiring items, and statistics.'
        },
        {
            question: 'Can I export my data?',
            answer: 'Yes! You can export inventory to CSV from the Import/Export page, or export all your data (GDPR) from Settings > Privacy & Data.'
        },
        {
            question: 'How do notifications work?',
            answer: 'You receive real-time notifications for expiring items, low stock, and system updates. Enable browser notifications in Settings for desktop alerts. Email notifications are sent daily at 9 AM.'
        },
        {
            question: 'What are the different user roles?',
            answer: 'USER role can manage their own inventory. ADMIN role has additional access to audit logs, scheduler monitoring, and system-wide statistics.'
        },
        {
            question: 'How do I delete my account?',
            answer: 'Go to Settings > Privacy & Data and click "Delete Account". You can set a retention period (7-365 days) before permanent deletion. You can also export your data first.'
        }
    ];

    const guides = [
        {
            title: 'Getting Started',
            description: 'Learn the basics of Smart Inventory',
            icon: <Book size={24} />,
            link: '/docs/getting-started'
        },
        {
            title: 'Video Tutorials',
            description: 'Watch step-by-step video guides',
            icon: <Video size={24} />,
            link: '/docs/videos'
        },
        {
            title: 'API Documentation',
            description: 'Integrate with our REST API',
            icon: <MessageCircle size={24} />,
            link: '/swagger-ui.html'
        }
    ];

    return (
        <div>
            <h2 className="text-2xl text-gradient mb-6">Help & Support</h2>

            {/* Quick Links */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {guides.map((guide, index) => (
                    <div key={index} className="glass-card hover:scale-105 transition cursor-pointer">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="text-blue-400">{guide.icon}</div>
                            <h3 className="font-semibold">{guide.title}</h3>
                        </div>
                        <p className="text-sm text-gray-400">{guide.description}</p>
                    </div>
                ))}
            </div>

            {/* FAQ Section */}
            <div className="glass-panel">
                <h3 className="text-xl mb-4 flex items-center gap-2">
                    <HelpCircle size={24} />
                    Frequently Asked Questions
                </h3>

                <div className="space-y-3">
                    {faqs.map((faq, index) => (
                        <div key={index} className="border border-gray-700 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                                className="w-full px-4 py-3 flex justify-between items-center hover:bg-gray-800/50 transition"
                            >
                                <span className="font-medium text-left">{faq.question}</span>
                                {openFaq === index ? (
                                    <ChevronUp size={20} className="flex-shrink-0" />
                                ) : (
                                    <ChevronDown size={20} className="flex-shrink-0" />
                                )}
                            </button>

                            {openFaq === index && (
                                <div className="px-4 py-3 bg-gray-800/30 border-t border-gray-700">
                                    <p className="text-gray-300 leading-relaxed">{faq.answer}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Contact Support */}
            <div className="glass-panel mt-6">
                <h3 className="text-xl mb-4">Still Need Help?</h3>
                <p className="text-gray-400 mb-4">
                    Can't find what you're looking for? Our support team is here to help.
                </p>
                <div className="flex gap-3">
                    <button className="btn btn-primary">
                        <MessageCircle size={16} />
                        Contact Support
                    </button>
                    <button className="btn btn-secondary">
                        <Book size={16} />
                        View Documentation
                    </button>
                </div>
            </div>

            {/* Keyboard Shortcuts */}
            <div className="glass-panel mt-6">
                <h3 className="text-xl mb-4">Keyboard Shortcuts</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex justify-between items-center p-2 bg-gray-800/30 rounded">
                        <span>Add New Item</span>
                        <kbd className="px-2 py-1 bg-gray-700 rounded text-sm">Ctrl + N</kbd>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-800/30 rounded">
                        <span>Search</span>
                        <kbd className="px-2 py-1 bg-gray-700 rounded text-sm">Ctrl + K</kbd>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-800/30 rounded">
                        <span>Open Dashboard</span>
                        <kbd className="px-2 py-1 bg-gray-700 rounded text-sm">Ctrl + D</kbd>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-800/30 rounded">
                        <span>View Notifications</span>
                        <kbd className="px-2 py-1 bg-gray-700 rounded text-sm">Ctrl + B</kbd>
                    </div>
                </div>
            </div>
        </div>
    );
}
