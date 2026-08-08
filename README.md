# কৃষক মূল্য সন্ধি (Krishak Mullo Sandhi)
**দামের সাথে, কৃষকের পাশে | With the price, beside the farmer**

<br />

## 🌾 Problem Statement
A trustworthy crop price advisor built for Bengali-speaking farmers in West Bengal, addressing distress selling, middleman exploitation, and language/accessibility barriers in agricultural price discovery.

<br />

## ✨ Features
* **Real-Time Verified Mandi Prices:** Live data fetched via government API for accurate crop values.
* **Sell Now/Hold Recommendation:** Smart advisory to help farmers maximize their profits based on market trends.
* **Value Factor Fairness Check:** Evaluates buyer offers to ensure fair pricing and prevent exploitation.
* **Voice Input in Bengali:** Accessible voice-based interaction tailored for local farmers.
* **Nearest Profitable Mandi Finder:** Discovers the most lucrative market, automatically factoring in transport costs.
* **Full Bengali/English Toggle:** Seamless bilingual support for wider usability.
* **Story-Driven Landing Page:** A scroll-based animated landing page illustrating the farmer's journey.

<br />

## 🛠️ Tech Stack

| Feature | Technology |
| :--- | :--- |
| **Frontend Framework** | React, Vite |
| **Styling & UI** | Tailwind CSS |
| **Animations** | Framer Motion |
| **Market Data** | data.gov.in Agmarknet API |
| **Voice Input** | Web Speech API |
| **Distance Calculation** | Haversine Formula |

<br />

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites
* Node.js (v18 or higher recommended)
* npm or yarn

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Krishak-Mullo-Sandhi
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   * Copy the example environment file:
     ```bash
     cp .env.example .env
     ```
   * Open the newly created `.env` file and populate it with your keys:
     ```env
     VITE_DATA_GOV_API_KEY=your_api_key_here
     VITE_DATA_GOV_RESOURCE_ID=your_resource_id_here
     ```
   > **Note:** To obtain these credentials, create an account on [data.gov.in](https://data.gov.in/), locate the relevant Agmarknet API dataset, and generate an API key from your user dashboard.

4. **Start the Development Server**
   ```bash
   npm run dev
   ```

<br />

## 📂 Folder Structure

```text
Krishak-Mullo-Sandhi/
├── public/              # Static public assets
├── src/
│   ├── components/      # Reusable React components
│   ├── pages/           # Page level components (Landing, App views)
│   ├── utils/           # Utility functions (API fetch, calculations)
│   ├── App.jsx          # Root application component
│   ├── index.css        # Global CSS and Tailwind directives
│   └── main.jsx         # React application entry point
├── .env.example         # Template for environment variables
├── index.html           # Main HTML file
├── package.json         # Project metadata and scripts
├── tailwind.config.js   # Tailwind configuration
└── vite.config.js       # Vite configuration
```



## 👥 Team

**Team Phoenix**
* Sagnik
* Ankit Saha
* Shankhanil Chandra
* Satarupa Dhali

<br />

## 📄 License

This project is licensed under the MIT License.
