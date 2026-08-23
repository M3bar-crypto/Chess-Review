# ♟️ Smart Chess Reviewer (محلل النقلات الذكي)

موقع ويب تفاعلي ومجاني بلكامل لمراجعة وتحليل مباريات الشطرنج المستوردة مباشرة من موقع **Chess.com**، باستخدام الذكاء الاصطناعي عبر **Grok API (xAI)** لتقديم تقييمات ونقد تكتيكي بنمط بشري مفهوم بدلاً من المحركات التقليدية المعتمدة على الأرقام الجافة.

---

## 🌟 المميزات الرئيسية (Key Features)

* **جلب المباريات تلقائياً:** إمكانية البحث باسم أي لاعب على منصة Chess.com واستدعاء آخر مبارياته المسجلة بنقرة زر.
* **تحليل ذكي بالنقد البشري:** استخدام نموذج **Grok** لتصنيف كل نقلة إلى فئات تكتيكية واضحة (*أسطورية، عظيمة، الأفضل، جيدة، غير دقيقة، خطأ، كارثية*) مع شرح عربي مبسط.
* **رقعة تفاعلية وسلسة:** عرض الرقعة وتحديث مواضع القطع لحظياً مع إمكانية التنقل بين النقلات (البداية، السابقة، التالية، النهاية).
* **منع الهلوسة التكتيكية (Anti-Hallucination):** استخراج معطيات الرقعة الدقيقة (مثل الكش، الكش مات، والقطع المأكولة) بواسطة مكتبة محرك الشطرنج وتمريرها للذكاء الاصطناعي لضمان دقة التحليل.
* **تحسين الأداء واستغلال الموارد:**
  * **نظام التخزين المؤقت (In-Memory Caching):** حفظ التقييمات السابقة للحد من استهلاك الـ API وتريع استجابة الواجهة.
  * **إلغاء الطلبات المعلقة (AbortController):** إلغاء تحليل النقلات القديمة فوراً عند تنقل المستخدم السريع بين الأزرار.
  * **معالجة ضغط الطلبات (Rate Limit Handling):** نظام إعادة محاولة تلقائي (Backoff Retry) عند مواجهة خطأ كثرة الطلبات (429).

---

## 🛠️ التقنيات المستخدمة (Tech Stack)

| التقنية / المكتبة | الاستخدام والدور في المشروع |
| :--- | :--- |
| **HTML5 / CSS3** | بناء هيكلية الواجهة والتصميم التفاعلي الداكن (Dark Mode UI). |
| **JavaScript (ES6+)** | كود المنطق البرمجي وإدارة حالات اللعبة والاتصال بالخدمات الخارجية. |
| **jQuery** | تسهيل التفاعل مع عناصر الواجهة (DOM Manipulation) وتنسيق الأحداث. |
| **Chessboard.js** | عرض رقعة الشطرنج والقطع وتحريكها بصرياً. |
| **Chess.js** | إدارة قواعد الشطرنج، التحقق من صحة النقلات، قراءة صيغ PGN/FEN، واستخراج الأحداث. |
| **xAI Grok API** | محرك الذكاء الاصطناعي المسؤول عن تقييم النقلات وإرجاع استجابات JSON محددة. |
| **Chess.com Public API** | استدعاء أرشيف المباريات وسجل اللاعبين. |

---

## ⚙️ طريقة العمل (How It Works)

1. يدخل المستخدم اسم حسابه في Chess.com لجلب قائمة بأحدث المباريات.
2. عند اختيار مباراة، يتم تحميل نص الـ PGN وتفكيكه بواسطة `Chess.js`.
3. عند التنقل للنقلة التالية، يتم أخذ موقف الرقعة (FEN) قبل وبعد الحركة وتمريره مع تفاصيل التضحيات إلى **Grok API**.
4. يحلل Grok الموقف ويرجع النتيجة بصيغة `JSON` تتضمن التصنيف والنص العربي لتحديث الواجهة فوراً.

---

## 🚀 التشغيل المحلي (Setup & Installation)

1. قم باستيراد المستودع (Clone):
   ```bash
   git clone [https://github.com/your-username/chess-reviewer.git](https://github.com/your-username/chess-reviewer.git)





   # ♟️ Smart Chess Reviewer

An interactive web application for reviewing and analyzing chess games imported directly from **Chess.com**. 
Powered by the **Grok API (xAI)**, it provides human-like tactical critiques and evaluations instead of traditional, score-heavy engine outputs.

---

## 🌟 Key Features

* **Automated Game Import:** Search any Chess.com username to fetch and display their latest recorded games with a single click.
* **AI-Powered Humanized Analysis:** Utilizes the **Grok** model to classify every move into clear tactical categories
(*Brilliant, Great, Best, Good, Inaccuracy, Mistake, Blunder*) accompanied by concise explanations.
* **Interactive Chessboard:** Dynamic board rendering with move-by-move navigation controls (*Start, Previous, Next, End*).
* **Anti-Hallucination Safeguards:** Extracts exact board state data (checks, checkmates, captured pieces)
*  via the chess engine library and feeds it directly to the LLM to prevent analytical errors.
* **Performance & Resource Optimization:**
  * **In-Memory Caching:** Stores evaluation results locally to minimize API consumption and accelerate UI response time.
  * **Request Cancellation (`AbortController`):** Instantly aborts pending evaluation requests when the user navigates rapidly between moves.
  * **Rate Limit Management:** Built-in exponential backoff retry logic for handling API rate limits (HTTP 429).

---

## 🛠️ Tech Stack

| Technology / Library | Role & Purpose |
| :--- | :--- |
| **HTML5 / CSS3** | Modern Dark Mode UI layout and styling. |
| **JavaScript (ES6+)** | Core application logic, state management, and asynchronous API integration. |
| **jQuery** | DOM manipulation and UI event handling. |
| **Chessboard.js** | Visual chessboard rendering and piece placement. |
| **Chess.js** | Chess rules validation, FEN/PGN parsing, move history, and state extraction. |
| **xAI Grok API** | LLM integration for tactical move evaluations and structured JSON output. |
| **Chess.com Public API** | Fetching player archives and recent match data. |

---

## ⚙️ How It Works

1. The user inputs a Chess.com username to retrieve recent game archives.
2. Selecting a match parses the game's PGN using `Chess.js`.
3. As the user steps through moves, FEN positions before and after the move—along with capture details—are sent to the **Grok API**.
4. Grok evaluates the tactical state and returns a structured `JSON` payload, updating the UI badge and explanation in real time.

---

## 🚀 Setup & Installation

1. Clone the repository:
   ```bash
   git clone [https://github.com/your-username/chess-reviewer.git](https://github.com/your-username/chess-reviewer.git)
