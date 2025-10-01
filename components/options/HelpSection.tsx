import React, { useState } from "react"

const HelpSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"guide" | "faq" | "about">("guide")

  const ariaSelectedGuide = activeTab === "guide" ? "true" : "false"
  const ariaSelectedFaq = activeTab === "faq" ? "true" : "false"
  const ariaSelectedAbout = activeTab === "about" ? "true" : "false"

  return (
    <div className="help-container">
      <div className="help-header">
        <h2 className="help-title text-2xl font-bold text-gray-800 mb-6">
          Help & About
        </h2>
        <nav
          className="help-tabs flex space-x-1 bg-gray-100 rounded-lg p-1 mb-6"
          role="tablist">
          <button
            className={`tab-button px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "guide"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-gray-600 hover:text-gray-800"
            }`}
            onClick={() => setActiveTab("guide")}
            role="tab"
            aria-selected={ariaSelectedGuide}>
            User Guide
          </button>
          <button
            className={`tab-button px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "faq"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-gray-600 hover:text-gray-800"
            }`}
            onClick={() => setActiveTab("faq")}
            role="tab"
            aria-selected={ariaSelectedFaq}>
            FAQ
          </button>
          <button
            className={`tab-button px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "about"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-gray-600 hover:text-gray-800"
            }`}
            onClick={() => setActiveTab("about")}
            role="tab"
            aria-selected={ariaSelectedAbout}>
            About
          </button>
        </nav>
      </div>

      <div className="help-content">
        {activeTab === "guide" && <UserGuide />}
        {activeTab === "faq" && <FAQ />}
        {activeTab === "about" && <AboutSection />}
      </div>
    </div>
  )
}

const UserGuide: React.FC = () => (
  <div className="user-guide">
    <h3 className="guide-title text-xl font-semibold text-gray-800 mb-6">
      Getting Started with IRCTC Autofill
    </h3>

    <div className="guide-section mb-8">
      <h4 className="guide-section-title text-lg font-medium text-gray-700 mb-4">
        Quick Start
      </h4>
      <ol className="guide-steps space-y-3">
        <li className="guide-step flex items-start">
          <span className="bg-indigo-100 text-indigo-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
            1
          </span>
          <div>
            <strong>Create a Profile:</strong> Click the extension icon and fill
            in your travel details and passenger information.
          </div>
        </li>
        <li className="guide-step flex items-start">
          <span className="bg-indigo-100 text-indigo-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
            2
          </span>
          <div>
            <strong>Save the Profile:</strong> Give your profile a memorable
            name and click "Save Profile".
          </div>
        </li>
        <li className="guide-step flex items-start">
          <span className="bg-indigo-100 text-indigo-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
            3
          </span>
          <div>
            <strong>Use on IRCTC:</strong> Visit the IRCTC booking page, click
            the extension icon, select your profile, and click "Autofill Now".
          </div>
        </li>
      </ol>
    </div>

    <div className="guide-section mb-8">
      <h4 className="guide-section-title text-lg font-medium text-gray-700 mb-4">
        Managing Profiles
      </h4>
      <ul className="guide-list space-y-2">
        <li className="flex items-center">
          <span className="text-indigo-500 mr-2">•</span>
          Access the Options page for advanced profile management
        </li>
        <li className="flex items-center">
          <span className="text-indigo-500 mr-2">•</span>
          Edit existing profiles by clicking the edit button
        </li>
        <li className="flex items-center">
          <span className="text-indigo-500 mr-2">•</span>
          Duplicate profiles to create similar bookings quickly
        </li>
        <li className="flex items-center">
          <span className="text-indigo-500 mr-2">•</span>
          Delete unused profiles to keep your list organized
        </li>
      </ul>
    </div>

    <div className="guide-section">
      <h4 className="guide-section-title text-lg font-medium text-gray-700 mb-4">
        Tips for Best Results
      </h4>
      <div className="tips-grid grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="tip-card bg-white border border-gray-200 rounded-lg p-4">
          <div className="tip-icon text-yellow-500 text-xl mb-3">💡</div>
          <h5 className="tip-title font-medium text-gray-800 mb-2">
            Use Correct Station Codes
          </h5>
          <p className="tip-description text-sm text-gray-600">
            Always use official IRCTC station codes (e.g., NDLS for New Delhi,
            BSB for Varanasi) for accurate autofill.
          </p>
        </div>

        <div className="tip-card bg-white border border-gray-200 rounded-lg p-4">
          <div className="tip-icon text-blue-500 text-xl mb-3">👥</div>
          <h5 className="tip-title font-medium text-gray-800 mb-2">
            Verify Passenger Details
          </h5>
          <p className="tip-description text-sm text-gray-600">
            Double-check passenger names and ages match your ID proofs before
            completing the booking.
          </p>
        </div>

        <div className="tip-card bg-white border border-gray-200 rounded-lg p-4">
          <div className="tip-icon text-green-500 text-xl mb-3">🛡️</div>
          <h5 className="tip-title font-medium text-gray-800 mb-2">
            Review Before Booking
          </h5>
          <p className="tip-description text-sm text-gray-600">
            Always review the filled information before proceeding with payment
            on IRCTC.
          </p>
        </div>
      </div>
    </div>
  </div>
)

const FAQ: React.FC = () => {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set())

  const toggleItem = (id: string) => {
    const newOpenItems = new Set(openItems)
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id)
    } else {
      newOpenItems.add(id)
    }
    setOpenItems(newOpenItems)
  }

  const faqItems = [
    {
      id: "safety",
      question: "Is it safe to use this extension?",
      answer:
        "Yes, this extension only stores data locally on your device and does not transmit any information to external servers. All your profile data remains private and secure."
    },
    {
      id: "terms",
      question: "Does using this extension violate IRCTC terms?",
      answer:
        "This extension simply fills form fields with your saved data. However, we recommend reviewing IRCTC's terms of service and using the extension responsibly."
    },
    {
      id: "data-loss",
      question: "What if I lose my saved profiles?",
      answer:
        "Use the Export feature in the Options page to create regular backups of your profiles. You can then import them if needed."
    },
    {
      id: "multiple-devices",
      question: "Can I use my profiles on multiple devices?",
      answer:
        "Currently, profiles are stored locally. Use the Export/Import feature to transfer profiles between devices."
    },
    {
      id: "not-working",
      question: "What if autofill stops working?",
      answer:
        "IRCTC occasionally updates their website. If autofill stops working, check for extension updates or adjust the fill delay in settings."
    }
  ]

  return (
    <div className="faq-section">
      <h3 className="faq-title text-xl font-semibold text-gray-800 mb-6">
        Frequently Asked Questions
      </h3>

      <div className="faq-list space-y-3" role="list">
        {faqItems.map((item) => {
          const ariaExpanded = openItems.has(item.id) ? "true" : "false"
          return (
            <div
              key={item.id}
              className="faq-item border border-gray-200 rounded-lg"
              role="listitem">
              <button
                className="faq-question w-full px-4 py-3 text-left bg-white hover:bg-gray-50 flex items-center justify-between rounded-lg transition-colors"
                onClick={() => toggleItem(item.id)}
                aria-expanded={ariaExpanded}
                aria-controls={`faq-answer-${item.id}`}>
                <span className="question-text font-medium text-gray-800">
                  {item.question}
                </span>
                <span className="question-icon text-gray-400">
                  {openItems.has(item.id) ? "⌄" : "⌃"}
                </span>
              </button>

              {openItems.has(item.id) && (
                <div
                  id={`faq-answer-${item.id}`}
                  className="faq-answer px-4 pb-3"
                  role="region"
                  aria-labelledby={`faq-question-${item.id}`}>
                  <p className="answer-text text-gray-600 text-sm leading-relaxed">
                    {item.answer}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

const AboutSection: React.FC = () => {
  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    })
  }

  // Mock manifest for now - in real extension this would come from chrome.runtime.getManifest()
  const manifest = {
    version: "1.0.0",
    version_name: new Date().toISOString()
  }

  return (
    <div className="about-section">
      <div className="about-header flex items-center mb-6">
        <img
          src="/assets/icon.png"
          alt=""
          className="about-icon w-16 h-16 mr-4"
        />
        <div className="about-info">
          <h3 className="about-title text-xl font-semibold text-gray-800">
            IRCTC Autofill Extension
          </h3>
          <p className="about-version text-sm text-gray-600">
            Version {manifest.version}
          </p>
        </div>
      </div>

      <div className="about-content">
        <div className="about-description mb-6">
          <p className="text-gray-700 mb-3">
            IRCTC Autofill is a browser extension designed to simplify the train
            booking process by automatically filling your travel and passenger
            details on the IRCTC website.
          </p>
          <p className="text-gray-700">
            Save multiple profiles for different travel scenarios and autofill
            forms with just one click. Your data is stored securely on your
            device and never transmitted to external servers.
          </p>
        </div>

        <div className="about-details mb-6">
          <div className="detail-grid grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="detail-item bg-white border border-gray-200 rounded-lg p-4">
              <div className="detail-icon text-indigo-500 text-xl mb-2">📅</div>
              <div className="detail-content">
                <h4 className="detail-title font-medium text-gray-800 mb-1">
                  Last Updated
                </h4>
                <p className="detail-value text-sm text-gray-600">
                  {formatDate(manifest.version_name || new Date())}
                </p>
              </div>
            </div>

            <div className="detail-item bg-white border border-gray-200 rounded-lg p-4">
              <div className="detail-icon text-indigo-500 text-xl mb-2">💻</div>
              <div className="detail-content">
                <h4 className="detail-title font-medium text-gray-800 mb-1">
                  Built With
                </h4>
                <p className="detail-value text-sm text-gray-600">
                  Plasmo Framework, React, TypeScript
                </p>
              </div>
            </div>

            <div className="detail-item bg-white border border-gray-200 rounded-lg p-4">
              <div className="detail-icon text-indigo-500 text-xl mb-2">🛡️</div>
              <div className="detail-content">
                <h4 className="detail-title font-medium text-gray-800 mb-1">
                  Privacy
                </h4>
                <p className="detail-value text-sm text-gray-600">
                  All data stored locally on your device
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="about-actions mb-6">
          <div className="action-grid grid grid-cols-1 md:grid-cols-3 gap-3">
            <a
              href="https://github.com/your-repo/irctc-autofill"
              target="_blank"
              rel="noopener noreferrer"
              className="btn bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center">
              <span className="mr-2">🔗</span> View Source Code
            </a>

            <a
              href="mailto:support@example.com"
              className="btn bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center">
              <span className="mr-2">📧</span> Report Issue
            </a>

            <button
              onClick={() => {
                // In real extension: window.open(chrome.runtime.getURL("privacy-policy.html"))
                alert("Privacy Policy would open here")
              }}
              className="btn bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center">
              <span className="mr-2">📄</span> Privacy Policy
            </button>
          </div>
        </div>

        <div className="about-disclaimer">
          <div className="disclaimer-box bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start">
              <div className="disclaimer-icon text-yellow-500 text-xl mr-3 mt-0.5">
                ⚠️
              </div>
              <div className="disclaimer-content">
                <h4 className="disclaimer-title font-medium text-yellow-800 mb-2">
                  Important Disclaimer
                </h4>
                <p className="disclaimer-text text-yellow-700 text-sm">
                  This extension is not affiliated with or endorsed by IRCTC or
                  Indian Railways. Please ensure that your use of this extension
                  complies with IRCTC's terms of service. Always verify all
                  details before completing your booking.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export { HelpSection }
