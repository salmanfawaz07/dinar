import { useState, useEffect, useRef } from "react";

// ============================================================
// THEME & CONSTANTS
// ============================================================
const OCCASIONS = ["Casual", "Office", "Date Night", "Wedding", "Party", "College", "Beach", "Gym", "Formal Gala", "Travel"];
const WEATHERS = ["Hot & Sunny", "Warm", "Cool", "Cold", "Rainy", "Snowy"];
const MOODS = ["Confident", "Playful", "Elegant", "Minimalist", "Bold", "Romantic", "Edgy", "Cozy"];
const SKIN_TONES = ["Fair", "Light", "Medium", "Olive", "Tan", "Brown", "Deep Brown", "Dark"];
const CLOTHING_TYPES = ["T-Shirt", "Shirt", "Blouse", "Dress", "Jacket", "Coat", "Pants", "Jeans", "Skirt", "Shorts", "Sweater", "Hoodie", "Suit", "Shoes", "Sneakers", "Boots", "Accessories", "Bag"];
const COLORS = ["Black", "White", "Navy", "Beige", "Red", "Pink", "Blue", "Green", "Yellow", "Purple", "Orange", "Grey", "Brown", "Multi"];

// Mock AI responses
const MOCK_OUTFITS = [
  { top: "Crisp white linen Oxford shirt", bottom: "Slim-fit navy chinos", shoes: "Tan leather loafers", accessories: "Brown leather watch + minimal bracelet", vibe: "Smart Casual" },
  { top: "Oversized black graphic tee", bottom: "Relaxed-fit dark jeans", shoes: "Clean white chunky sneakers", accessories: "Silver chain necklace + black cap", vibe: "Street Luxe" },
  { top: "Silk sage green blouse", bottom: "High-waist tailored trousers", shoes: "Nude block heels", accessories: "Gold hoop earrings + structured tote", vibe: "Elevated Minimal" },
  { top: "Fitted ribbed mock-neck in cream", bottom: "Chocolate brown wide-leg trousers", shoes: "Pointed-toe Chelsea boots", accessories: "Tortoise sunglasses + dainty layered necklaces", vibe: "Editorial Chic" },
  { top: "Denim jacket over white tee", bottom: "Floral midi skirt", shoes: "White Converse high-tops", accessories: "Straw bag + hair scarf", vibe: "Effortless Cool" },
];

const MOCK_CHAT_RESPONSES = [
  "For a party, I'd suggest going bold! Try a fitted blazer in a rich jewel tone — emerald, burgundy, or cobalt — paired with slim trousers and clean leather shoes. Add a statement watch and you're instantly the best-dressed person in the room. 🎉",
  "Based on your body measurements and style profile, a monochromatic look would be incredibly flattering for you. Try an all-camel or all-charcoal outfit — it elongates your silhouette and reads as very intentional and stylish.",
  "The capsule wardrobe rule: invest in 3 great pairs of pants (black, navy, khaki), 5 versatile tops, 2 blazers, and 2 quality shoes. Everything becomes an outfit. You'll never say 'I have nothing to wear' again.",
  "For hot weather while staying stylish: linen is your best friend. Loose-fit linen trousers + a breathable linen shirt in earthy tones = effortlessly cool. Add leather sandals and minimal gold jewelry.",
  "Color theory for your skin tone: warm skin tones glow in earthy palettes — terracotta, olive, warm whites, and gold. Cool skin tones shine in jewel tones and crisp whites. Neutral tones can wear almost anything — lucky you!",
];

const MOCK_WARDROBE = [
  { id: 1, name: "Oversized White Tee", type: "T-Shirt", color: "White", category: "Tops", detected: "White Cotton T-Shirt", emoji: "👕" },
  { id: 2, name: "Slim Navy Chinos", type: "Pants", color: "Navy", category: "Bottoms", detected: "Navy Chino Trousers", emoji: "👖" },
  { id: 3, name: "Black Leather Jacket", type: "Jacket", color: "Black", category: "Outerwear", detected: "Black Leather Biker Jacket", emoji: "🧥" },
  { id: 4, name: "White Sneakers", type: "Sneakers", color: "White", category: "Shoes", detected: "Clean White Sneakers", emoji: "👟" },
  { id: 5, name: "Floral Midi Dress", type: "Dress", color: "Multi", category: "Dresses", detected: "Floral Print Midi Dress", emoji: "👗" },
];

const MOCK_TRENDS = [
  { id: 1, title: "Quiet Luxury", desc: "Understated elegance through neutral tones, fine fabrics, and impeccable tailoring. Less logo, more quality.", tags: ["Minimalist", "Premium", "SS2025"], color: "#C9B89A" },
  { id: 2, title: "Dopamine Dressing", desc: "Wear your mood. Bold saturated colors and maximalist layering to boost energy and confidence.", tags: ["Colorful", "Bold", "Trending"], color: "#FF6B6B" },
  { id: 3, title: "Neo-Gorpcore", desc: "Technical outdoor wear elevated to streetwear status. Utility meets urban aesthetic.", tags: ["Functional", "Street", "AW2025"], color: "#4CAF8C" },
  { id: 4, title: "Coastal Grandmother", desc: "Linen, stripes, sunhats, and effortless sophistication inspired by Mediterranean living.", tags: ["Relaxed", "Elegant", "Summer"], color: "#87CEEB" },
  { id: 5, title: "Dark Romance", desc: "Velvet, corsets, deep jewel tones and Victorian-inspired silhouettes with modern edge.", tags: ["Dark", "Feminine", "AW2025"], color: "#6B2D8B" },
  { id: 6, title: "Clean Girl Aesthetic", desc: "Dewy skin, sleek hair, gold jewelry, and neutral basics. Effortless and polished at all times.", tags: ["Minimal", "Fresh", "Viral"], color: "#E8D5B7" },
];

// ============================================================
// MAIN APP
// ============================================================
export default function StyleSense() {
  const [page, setPage] = useState("landing");
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [wardrobe, setWardrobe] = useState(MOCK_WARDROBE);
  const [generatedOutfit, setGeneratedOutfit] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { role: "assistant", text: "Hi! I'm your AI stylist. Ask me anything about fashion, outfits, or style advice. I know your measurements and preferences, so my advice is personalized just for you! ✨" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [activeNav, setActiveNav] = useState("dashboard");
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminView, setAdminView] = useState("overview");
  const [showAddWardrobe, setShowAddWardrobe] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [outfitForm, setOutfitForm] = useState({ occasion: "Casual", weather: "Warm", mood: "Confident" });
  const [apiKey, setApiKey] = useState("");
  const [showApiModal, setShowApiModal] = useState(false);

  const navigate = (p) => {
    setPage(p);
    if (p === "dashboard") setActiveNav("dashboard");
  };

  // ============================================================
  // LANDING PAGE
  // ============================================================
  if (page === "landing") return <LandingPage onEnter={() => navigate("auth")} />;
  if (page === "auth") return <AuthPage onLogin={(u, admin) => { setUser(u); setIsAdmin(admin); navigate(admin ? "admin" : "onboarding"); }} />;
  if (page === "onboarding") return (
    <OnboardingPage
      step={onboardingStep}
      setStep={setOnboardingStep}
      onComplete={(p) => { setProfile(p); navigate("dashboard"); }}
    />
  );
  if (page === "admin") return <AdminPanel onBack={() => navigate("landing")} trends={MOCK_TRENDS} users={[{ name: "Alex Rivera", email: "alex@demo.com" }, { name: "Jordan Lee", email: "jordan@demo.com" }]} wardrobe={wardrobe} />;

  // Main App Shell
  return (
    <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", background: "#0A0A0A", minHeight: "100vh", color: "#F5F0E8" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #111; } ::-webkit-scrollbar-thumb { background: #C4A882; border-radius: 2px; }
        .nav-link { cursor: pointer; transition: all 0.2s; }
        .nav-link:hover { color: #C4A882; }
        .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; transition: all 0.3s; }
        .card:hover { border-color: rgba(196,168,130,0.3); background: rgba(255,255,255,0.06); }
        .btn-gold { background: linear-gradient(135deg, #C4A882, #A8895E); color: #0A0A0A; border: none; border-radius: 8px; cursor: pointer; font-family: 'DM Sans', sans-serif; font-weight: 500; transition: all 0.2s; }
        .btn-gold:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(196,168,130,0.3); }
        .btn-outline { background: transparent; border: 1px solid rgba(196,168,130,0.4); color: #C4A882; border-radius: 8px; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s; }
        .btn-outline:hover { background: rgba(196,168,130,0.1); }
        input, select, textarea { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: #F5F0E8; font-family: 'DM Sans', sans-serif; padding: 10px 14px; outline: none; transition: border 0.2s; width: 100%; }
        input:focus, select:focus, textarea:focus { border-color: #C4A882; }
        input::placeholder, textarea::placeholder { color: rgba(245,240,232,0.3); }
        select option { background: #1A1A1A; }
        .shimmer { background: linear-gradient(90deg, rgba(255,255,255,0.05) 25%, rgba(196,168,130,0.1) 50%, rgba(255,255,255,0.05) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .fade-in { animation: fadeIn 0.5s ease forwards; }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
        .chat-bubble-in { animation: fadeIn 0.3s ease forwards; }
        .tag { background: rgba(196,168,130,0.15); border: 1px solid rgba(196,168,130,0.3); color: #C4A882; border-radius: 20px; padding: 3px 10px; font-size: 11px; font-family: 'DM Sans'; display: inline-block; }
      `}</style>

      <div style={{ display: "flex", minHeight: "100vh" }}>
        {/* Sidebar */}
        <Sidebar activeNav={activeNav} setActiveNav={setActiveNav} user={user} profile={profile} onLogout={() => navigate("landing")} />

        {/* Main Content */}
        <main style={{ flex: 1, marginLeft: 260, padding: "32px 40px", maxWidth: "calc(100vw - 260px)", overflowY: "auto", maxHeight: "100vh" }}>
          {activeNav === "dashboard" && <DashboardView profile={profile} wardrobe={wardrobe} setActiveNav={setActiveNav} />}
          {activeNav === "generator" && (
            <GeneratorView
              form={outfitForm} setForm={setOutfitForm}
              onGenerate={() => {
                setIsGenerating(true);
                setGeneratedOutfit(null);
                setTimeout(() => {
                  setGeneratedOutfit(MOCK_OUTFITS[Math.floor(Math.random() * MOCK_OUTFITS.length)]);
                  setIsGenerating(false);
                }, 2200);
              }}
              isGenerating={isGenerating}
              generatedOutfit={generatedOutfit}
              profile={profile}
              apiKey={apiKey}
              onApiClick={() => setShowApiModal(true)}
            />
          )}
          {activeNav === "wardrobe" && (
            <WardrobeView
              wardrobe={wardrobe} setWardrobe={setWardrobe}
              showAdd={showAddWardrobe} setShowAdd={setShowAddWardrobe}
            />
          )}
          {activeNav === "trends" && <TrendsView trends={MOCK_TRENDS} setActiveNav={setActiveNav} setForm={setOutfitForm} />}
          {activeNav === "chat" && (
            <ChatView
              messages={chatMessages} setMessages={setChatMessages}
              input={chatInput} setInput={setChatInput}
              isLoading={isChatLoading}
              onSend={() => {
                if (!chatInput.trim()) return;
                const msg = chatInput.trim();
                setChatInput("");
                setChatMessages(prev => [...prev, { role: "user", text: msg }]);
                setIsChatLoading(true);
                setTimeout(() => {
                  setChatMessages(prev => [...prev, {
                    role: "assistant",
                    text: MOCK_CHAT_RESPONSES[Math.floor(Math.random() * MOCK_CHAT_RESPONSES.length)]
                  }]);
                  setIsChatLoading(false);
                }, 1400);
              }}
            />
          )}
          {activeNav === "profile" && <ProfileView profile={profile} setProfile={setProfile} user={user} />}
        </main>
      </div>

      {/* API Key Modal */}
      {showApiModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div className="card fade-in" style={{ padding: 32, width: 420 }}>
            <h3 style={{ fontFamily: "'Cormorant Garamond'", fontSize: 24, marginBottom: 8 }}>API Configuration</h3>
            <p style={{ fontSize: 13, fontFamily: "'DM Sans'", color: "rgba(245,240,232,0.5)", marginBottom: 20 }}>Enter your Gemini API key to enable live AI outfit generation. Leave empty to use demo mode.</p>
            <input value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="AIza..." style={{ marginBottom: 16 }} />
            <div style={{ display: "flex", gap: 12 }}>
              <button className="btn-gold" style={{ flex: 1, padding: "10px 0" }} onClick={() => setShowApiModal(false)}>Save Key</button>
              <button className="btn-outline" style={{ flex: 1, padding: "10px 0" }} onClick={() => setShowApiModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// LANDING PAGE
// ============================================================
function LandingPage({ onEnter }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", background: "#0A0A0A", color: "#F5F0E8", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-20px); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(40px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
        .hero-text { animation: fadeUp 1s ease 0.2s both; }
        .hero-sub { animation: fadeUp 1s ease 0.5s both; }
        .hero-btn { animation: fadeUp 1s ease 0.8s both; }
        .feature-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 20px; padding: 32px; transition: all 0.4s; cursor: default; }
        .feature-card:hover { border-color: rgba(196,168,130,0.4); background: rgba(196,168,130,0.06); transform: translateY(-4px); }
        .btn-gold { background: linear-gradient(135deg, #C4A882, #A8895E); color: #0A0A0A; border: none; border-radius: 8px; cursor: pointer; font-family: 'DM Sans', sans-serif; font-weight: 600; font-size: 15px; padding: 16px 48px; transition: all 0.3s; letter-spacing: 0.5px; }
        .btn-gold:hover { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(196,168,130,0.35); }
        .btn-outline { background: transparent; border: 1px solid rgba(196,168,130,0.5); color: #C4A882; border-radius: 8px; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: 14px; padding: 14px 32px; transition: all 0.3s; }
        .btn-outline:hover { background: rgba(196,168,130,0.1); }
        .grain { position: fixed; inset: 0; pointer-events: none; opacity: 0.03; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E"); z-index: 9999; }
      `}</style>

      <div className="grain" />

      {/* Nav */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: "20px 60px", display: "flex", justifyContent: "space-between", alignItems: "center", background: scrolled ? "rgba(10,10,10,0.95)" : "transparent", backdropFilter: scrolled ? "blur(20px)" : "none", borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none", transition: "all 0.3s" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: 2, background: "linear-gradient(135deg, #C4A882, #F5F0E8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>STYLESENSE</span>
        </div>
        <div style={{ display: "flex", gap: 32, fontFamily: "'DM Sans'", fontSize: 14, color: "rgba(245,240,232,0.6)" }}>
          {["Features", "How It Works", "Pricing"].map(l => (
            <span key={l} style={{ cursor: "pointer", transition: "color 0.2s" }} onMouseEnter={e => e.target.style.color = "#C4A882"} onMouseLeave={e => e.target.style.color = "rgba(245,240,232,0.6)"}>{l}</span>
          ))}
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button className="btn-outline" style={{ padding: "10px 24px" }} onClick={onEnter}>Log In</button>
          <button className="btn-gold" style={{ padding: "10px 24px" }} onClick={onEnter}>Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", position: "relative", padding: "120px 40px 60px" }}>
        {/* Background orbs */}
        <div style={{ position: "absolute", top: "20%", left: "10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(196,168,130,0.08) 0%, transparent 70%)", filter: "blur(40px)", animation: "float 8s ease-in-out infinite" }} />
        <div style={{ position: "absolute", bottom: "20%", right: "10%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(168,137,94,0.06) 0%, transparent 70%)", filter: "blur(40px)", animation: "float 6s ease-in-out infinite 2s" }} />

        <div style={{ maxWidth: 800, position: "relative" }}>
          <div style={{ display: "inline-block", background: "rgba(196,168,130,0.12)", border: "1px solid rgba(196,168,130,0.3)", borderRadius: 20, padding: "6px 18px", marginBottom: 28, fontFamily: "'DM Sans'", fontSize: 13, color: "#C4A882", letterSpacing: 1 }}>
            ✦ AI-POWERED PERSONAL STYLIST
          </div>
          <h1 className="hero-text" style={{ fontSize: "clamp(52px, 8vw, 96px)", fontWeight: 300, lineHeight: 1.05, letterSpacing: -1, marginBottom: 24 }}>
            Your Personal<br />
            <em style={{ fontStyle: "italic", background: "linear-gradient(135deg, #C4A882, #F5F0E8, #C4A882)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AI Stylist</em>
          </h1>
          <p className="hero-sub" style={{ fontSize: 18, fontFamily: "'DM Sans'", fontWeight: 300, color: "rgba(245,240,232,0.55)", lineHeight: 1.7, marginBottom: 44, maxWidth: 540, margin: "0 auto 44px" }}>
            StyleSense learns your body, your wardrobe, and your aesthetic — then crafts outfits that feel uniquely, undeniably <em>you</em>.
          </p>
          <div className="hero-btn" style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn-gold" onClick={onEnter}>Create Your Style →</button>
            <button className="btn-outline" onClick={onEnter}>Watch Demo</button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: "20px 60px 80px", display: "flex", justifyContent: "center", gap: 80 }}>
        {[["50K+", "Outfits Generated"], ["98%", "Style Accuracy"], ["200+", "Fashion Trends"], ["4.9★", "User Rating"]].map(([num, label]) => (
          <div key={label} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 40, fontWeight: 300, color: "#C4A882", marginBottom: 6 }}>{num}</div>
            <div style={{ fontSize: 13, fontFamily: "'DM Sans'", color: "rgba(245,240,232,0.4)", letterSpacing: 1 }}>{label}</div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section style={{ padding: "80px 60px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 60 }}>
          <h2 style={{ fontSize: 52, fontWeight: 300, marginBottom: 16 }}>Everything you need<br />to dress <em style={{ fontStyle: "italic", color: "#C4A882" }}>brilliantly</em></h2>
          <p style={{ fontFamily: "'DM Sans'", color: "rgba(245,240,232,0.45)", fontSize: 16 }}>Four powerful features. One seamless experience.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 24 }}>
          {[
            { icon: "✦", title: "AI Outfit Generator", desc: "Tell us the occasion, weather, and your mood. Our Gemini-powered AI crafts the perfect outfit from thousands of style combinations tailored to your exact body type." },
            { icon: "◈", title: "Digital Avatar Try-On", desc: "See outfits on a digital representation built from your actual measurements. No more guessing how something will look — preview before you dress." },
            { icon: "⬡", title: "Smart Wardrobe", desc: "Upload your clothes and our AI automatically identifies, categorizes, and tags each item. Your entire wardrobe, organized and searchable." },
            { icon: "◯", title: "Trend Intelligence", desc: "Stay ahead of fashion seasons with curated trend reports. Apply trending aesthetics directly to your style profile with one click." },
          ].map(f => (
            <div key={f.title} className="feature-card">
              <div style={{ fontSize: 28, color: "#C4A882", marginBottom: 20 }}>{f.icon}</div>
              <h3 style={{ fontSize: 24, fontWeight: 400, marginBottom: 12 }}>{f.title}</h3>
              <p style={{ fontFamily: "'DM Sans'", fontSize: 15, color: "rgba(245,240,232,0.5)", lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "100px 60px", textAlign: "center" }}>
        <div style={{ maxWidth: 600, margin: "0 auto", background: "rgba(196,168,130,0.06)", border: "1px solid rgba(196,168,130,0.2)", borderRadius: 32, padding: "60px 40px" }}>
          <h2 style={{ fontSize: 48, fontWeight: 300, marginBottom: 20 }}>Ready to dress<br /><em style={{ fontStyle: "italic", color: "#C4A882" }}>like yourself?</em></h2>
          <p style={{ fontFamily: "'DM Sans'", color: "rgba(245,240,232,0.45)", marginBottom: 36, fontSize: 16 }}>Join thousands who've discovered their signature style with AI.</p>
          <button className="btn-gold" onClick={onEnter} style={{ fontSize: 16, padding: "18px 56px" }}>Start Free →</button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: "32px 60px", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: 500, letterSpacing: 2, fontSize: 14, color: "rgba(245,240,232,0.4)" }}>STYLESENSE</span>
        <span style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.25)" }}>© 2025 StyleSense AI. All rights reserved.</span>
      </footer>
    </div>
  );
}

// ============================================================
// AUTH PAGE
// ============================================================
function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!email) { setError("Email required"); return; }
    setLoading(true);
    setError("");
    setTimeout(() => {
      setLoading(false);
      const isAdmin = email.toLowerCase().includes("admin");
      onLogin({ name: name || email.split("@")[0], email }, isAdmin);
    }, 1200);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0A", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Cormorant Garamond', serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400&family=DM+Sans:wght@300;400;500&display=swap'); * { box-sizing: border-box; margin:0; padding:0; } input { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: #F5F0E8; font-family: 'DM Sans', sans-serif; padding: 12px 16px; outline: none; width: 100%; transition: border 0.2s; } input:focus { border-color: #C4A882; } input::placeholder { color: rgba(245,240,232,0.3); } .btn-gold { background: linear-gradient(135deg, #C4A882, #A8895E); color: #0A0A0A; border: none; border-radius: 8px; cursor: pointer; font-family: 'DM Sans'; font-weight: 600; transition: all 0.2s; } .btn-gold:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(196,168,130,0.3); } @keyframes fadeIn { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } } .fade-in { animation: fadeIn 0.5s ease forwards; }`}</style>
      
      <div className="fade-in" style={{ width: 420, padding: 48, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: 2, background: "linear-gradient(135deg, #C4A882, #F5F0E8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 8 }}>STYLESENSE</div>
          <h2 style={{ fontSize: 32, fontWeight: 300 }}>{mode === "login" ? "Welcome back" : "Begin your journey"}</h2>
          <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "rgba(245,240,232,0.4)", marginTop: 8 }}>{mode === "login" ? "Your wardrobe awaits." : "Create your style identity."}</p>
        </div>

        {/* Google SSO */}
        <button onClick={handleSubmit} style={{ width: "100%", padding: "13px 20px", marginBottom: 20, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#F5F0E8", fontFamily: "'DM Sans'", fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transition: "all 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
          onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.06)"}>
          <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          Continue with Google
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }} />
          <span style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.3)" }}>or email</span>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {mode === "signup" && <input placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />}
          <input placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} type="email" />
          <input placeholder="Password" value={pass} onChange={e => setPass(e.target.value)} type="password" />
        </div>

        {error && <p style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "#FF6B6B", marginTop: 10 }}>{error}</p>}

        <button className="btn-gold" style={{ width: "100%", padding: "13px 20px", fontSize: 15, marginTop: 24 }} onClick={handleSubmit} disabled={loading}>
          {loading ? "Signing in..." : mode === "login" ? "Sign In →" : "Create Account →"}
        </button>

        <p style={{ textAlign: "center", fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.4)", marginTop: 24 }}>
          {mode === "login" ? "New to StyleSense? " : "Already have an account? "}
          <span style={{ color: "#C4A882", cursor: "pointer" }} onClick={() => setMode(mode === "login" ? "signup" : "login")}>
            {mode === "login" ? "Create account" : "Sign in"}
          </span>
        </p>
        <p style={{ textAlign: "center", fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.2)", marginTop: 12 }}>
          Tip: Use "admin@..." email to access admin panel
        </p>
      </div>
    </div>
  );
}

// ============================================================
// ONBOARDING
// ============================================================
function OnboardingPage({ step, setStep, onComplete }) {
  const [data, setData] = useState({ height: "", weight: "", chest: "", waist: "", shoulders: "", hips: "", legLength: "", skinTone: "Medium" });
  const up = (k, v) => setData(p => ({ ...p, [k]: v }));
  const totalSteps = 3;

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0A", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Cormorant Garamond', serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400&family=DM+Sans:wght@300;400;500&display=swap'); * { box-sizing: border-box; margin:0; padding:0; } input, select { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: #F5F0E8; font-family: 'DM Sans', sans-serif; padding: 11px 14px; outline: none; width: 100%; transition: border 0.2s; font-size: 14px; } input:focus, select:focus { border-color: #C4A882; } input::placeholder { color: rgba(245,240,232,0.3); } select option { background: #1A1A1A; } .btn-gold { background: linear-gradient(135deg, #C4A882, #A8895E); color: #0A0A0A; border: none; border-radius: 8px; cursor: pointer; font-family: 'DM Sans'; font-weight: 600; transition: all 0.2s; } @keyframes fadeIn { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } } .fade-in { animation: fadeIn 0.4s ease forwards; }`}</style>
      
      <div className="fade-in" style={{ width: 520, padding: 48, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24 }}>
        {/* Progress */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.4)" }}>Step {step} of {totalSteps}</span>
            <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: 2, background: "linear-gradient(135deg, #C4A882, #F5F0E8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>STYLESENSE</span>
          </div>
          <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2 }}>
            <div style={{ width: `${(step / totalSteps) * 100}%`, height: "100%", background: "linear-gradient(90deg, #C4A882, #A8895E)", borderRadius: 2, transition: "width 0.4s" }} />
          </div>
        </div>

        {step === 1 && (
          <>
            <h2 style={{ fontSize: 34, fontWeight: 300, marginBottom: 8 }}>Body Profile</h2>
            <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "rgba(245,240,232,0.4)", marginBottom: 28 }}>This helps us recommend outfits that fit and flatter your unique body.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {[["height", "Height (cm)"], ["weight", "Weight (kg)"]].map(([k, l]) => (
                <div key={k}>
                  <label style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.5)", display: "block", marginBottom: 6 }}>{l}</label>
                  <input placeholder={`e.g. ${k === "height" ? "175" : "70"}`} value={data[k]} onChange={e => up(k, e.target.value)} type="number" />
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14 }}>
              <label style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.5)", display: "block", marginBottom: 6 }}>Skin Tone</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {SKIN_TONES.map(t => (
                  <button key={t} onClick={() => up("skinTone", t)} style={{ padding: "7px 14px", borderRadius: 20, fontFamily: "'DM Sans'", fontSize: 13, cursor: "pointer", border: `1px solid ${data.skinTone === t ? "#C4A882" : "rgba(255,255,255,0.1)"}`, background: data.skinTone === t ? "rgba(196,168,130,0.2)" : "transparent", color: data.skinTone === t ? "#C4A882" : "rgba(245,240,232,0.5)", transition: "all 0.2s" }}>{t}</button>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 style={{ fontSize: 34, fontWeight: 300, marginBottom: 8 }}>Measurements</h2>
            <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "rgba(245,240,232,0.4)", marginBottom: 28 }}>For precise outfit fitting and proportional recommendations.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {[["chest", "Chest (cm)"], ["waist", "Waist (cm)"], ["shoulders", "Shoulders (cm)"], ["hips", "Hips (cm)"], ["legLength", "Leg Length (cm)"]].map(([k, l]) => (
                <div key={k}>
                  <label style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.5)", display: "block", marginBottom: 6 }}>{l}</label>
                  <input placeholder="in cm" value={data[k]} onChange={e => up(k, e.target.value)} type="number" />
                </div>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 style={{ fontSize: 34, fontWeight: 300, marginBottom: 8 }}>Avatar Photos</h2>
            <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "rgba(245,240,232,0.4)", marginBottom: 28 }}>Upload photos to generate your digital style avatar.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {[["Front Photo", "📸"], ["Side Photo", "📷"]].map(([label, icon]) => (
                <div key={label} style={{ border: "2px dashed rgba(196,168,130,0.3)", borderRadius: 12, padding: 28, textAlign: "center", cursor: "pointer", transition: "all 0.2s", background: "rgba(196,168,130,0.03)" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(196,168,130,0.6)"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(196,168,130,0.3)"}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
                  <div style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.5)", marginBottom: 4 }}>{label}</div>
                  <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.25)" }}>Click to upload</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 20, padding: 16, background: "rgba(196,168,130,0.06)", borderRadius: 12, border: "1px solid rgba(196,168,130,0.15)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "linear-gradient(135deg, #C4A882, #A8895E)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>👤</div>
                <div>
                  <div style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "#C4A882", fontWeight: 500 }}>Avatar Preview</div>
                  <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.4)" }}>Upload photos to generate your avatar</div>
                </div>
              </div>
              <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.3)", lineHeight: 1.6 }}>
                Height: {data.height || "--"}cm · Weight: {data.weight || "--"}kg · Skin: {data.skinTone}
              </div>
            </div>
          </>
        )}

        <div style={{ display: "flex", gap: 12, marginTop: 32 }}>
          {step > 1 && <button className="btn-gold" style={{ flex: 1, padding: "13px 0", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#F5F0E8" }} onClick={() => setStep(s => s - 1)}>← Back</button>}
          <button className="btn-gold" style={{ flex: 2, padding: "13px 0", fontSize: 15 }}
            onClick={() => step < totalSteps ? setStep(s => s + 1) : onComplete(data)}>
            {step === totalSteps ? "Enter StyleSense →" : "Continue →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// SIDEBAR
// ============================================================
function Sidebar({ activeNav, setActiveNav, user, profile, onLogout }) {
  const navItems = [
    { id: "dashboard", icon: "⊞", label: "Dashboard" },
    { id: "generator", icon: "✦", label: "Style Generator" },
    { id: "wardrobe", icon: "◈", label: "My Wardrobe" },
    { id: "trends", icon: "◯", label: "Trend Explorer" },
    { id: "chat", icon: "⬡", label: "AI Stylist" },
    { id: "profile", icon: "◎", label: "Profile" },
  ];

  return (
    <aside style={{ width: 260, background: "#0D0D0D", borderRight: "1px solid rgba(255,255,255,0.06)", padding: "28px 0", display: "flex", flexDirection: "column", position: "fixed", height: "100vh", left: 0, top: 0 }}>
      {/* Logo */}
      <div style={{ padding: "0 24px 28px", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: 16 }}>
        <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: 2, background: "linear-gradient(135deg, #C4A882, #F5F0E8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>STYLESENSE</div>
        <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.25)", letterSpacing: 1, marginTop: 3 }}>AI Fashion Platform</div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "0 12px" }}>
        {navItems.map(item => (
          <button key={item.id} onClick={() => setActiveNav(item.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", borderRadius: 10, border: "none", cursor: "pointer", marginBottom: 3, transition: "all 0.2s", background: activeNav === item.id ? "rgba(196,168,130,0.12)" : "transparent", color: activeNav === item.id ? "#C4A882" : "rgba(245,240,232,0.45)", fontFamily: "'DM Sans'", fontSize: 14, textAlign: "left", fontWeight: activeNav === item.id ? 500 : 400 }}>
            <span style={{ fontSize: 16, width: 20 }}>{item.icon}</span>
            {item.label}
            {activeNav === item.id && <div style={{ marginLeft: "auto", width: 4, height: 4, borderRadius: "50%", background: "#C4A882" }} />}
          </button>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: "16px 16px 0", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 10px", borderRadius: 10, background: "rgba(255,255,255,0.03)" }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #C4A882, #A8895E)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 600, color: "#0A0A0A", flexShrink: 0 }}>
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.name || "User"}</div>
            <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.email || ""}</div>
          </div>
          <button onClick={onLogout} style={{ background: "none", border: "none", color: "rgba(245,240,232,0.25)", cursor: "pointer", fontSize: 16, padding: 4, flexShrink: 0 }} title="Logout">↩</button>
        </div>
      </div>
    </aside>
  );
}

// ============================================================
// DASHBOARD VIEW
// ============================================================
function DashboardView({ profile, wardrobe, setActiveNav }) {
  return (
    <div className="fade-in">
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: 42, fontWeight: 300, marginBottom: 6 }}>Good morning ✦</h1>
        <p style={{ fontFamily: "'DM Sans'", fontSize: 15, color: "rgba(245,240,232,0.45)" }}>Your style universe awaits. What are we wearing today?</p>
      </div>

      {/* Quick Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        {[
          { label: "Wardrobe Items", value: wardrobe.length, icon: "◈", color: "#C4A882" },
          { label: "Outfits Created", value: "12", icon: "✦", color: "#87CEEB" },
          { label: "Style Score", value: "94", icon: "★", color: "#C4A882" },
          { label: "Trend Match", value: "87%", icon: "◯", color: "#4CAF8C" },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: "20px 24px" }}>
            <div style={{ fontSize: 22, color: s.color, marginBottom: 10 }}>{s.icon}</div>
            <div style={{ fontSize: 34, fontWeight: 300, color: "#F5F0E8", marginBottom: 4 }}>{s.value}</div>
            <div style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.4)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Avatar Card */}
        <div className="card" style={{ padding: 28, gridRow: "span 2" }}>
          <h3 style={{ fontSize: 20, fontWeight: 400, marginBottom: 4 }}>Your Avatar</h3>
          <p style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.4)", marginBottom: 24 }}>Digital style representation</p>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "32px 20px", background: "rgba(196,168,130,0.04)", borderRadius: 16, border: "1px solid rgba(196,168,130,0.1)" }}>
            {/* Stylized avatar */}
            <svg width="120" height="200" viewBox="0 0 120 200">
              <defs>
                <linearGradient id="avatarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#C4A882" />
                  <stop offset="100%" stopColor="#A8895E" />
                </linearGradient>
              </defs>
              {/* Head */}
              <circle cx="60" cy="35" r="22" fill="url(#avatarGrad)" opacity="0.9" />
              {/* Body */}
              <path d="M35 70 Q30 90 32 130 L88 130 Q90 90 85 70 Q72 58 60 58 Q48 58 35 70Z" fill="url(#avatarGrad)" opacity="0.7" />
              {/* Legs */}
              <rect x="38" y="128" width="18" height="52" rx="6" fill="url(#avatarGrad)" opacity="0.5" />
              <rect x="64" y="128" width="18" height="52" rx="6" fill="url(#avatarGrad)" opacity="0.5" />
              {/* Arms */}
              <path d="M35 72 Q18 90 20 115" stroke="url(#avatarGrad)" strokeWidth="14" fill="none" strokeLinecap="round" opacity="0.7" />
              <path d="M85 72 Q102 90 100 115" stroke="url(#avatarGrad)" strokeWidth="14" fill="none" strokeLinecap="round" opacity="0.7" />
              {/* Hair */}
              <ellipse cx="60" cy="15" rx="22" ry="8" fill="#8B6914" />
              {/* Face details */}
              <circle cx="53" cy="33" r="2.5" fill="#0A0A0A" opacity="0.5" />
              <circle cx="67" cy="33" r="2.5" fill="#0A0A0A" opacity="0.5" />
              <path d="M54 42 Q60 47 66 42" stroke="#0A0A0A" strokeWidth="1.5" fill="none" opacity="0.5" strokeLinecap="round" />
            </svg>
          </div>
          {profile && (
            <div style={{ marginTop: 20 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {[["Height", `${profile.height || "--"}cm`], ["Weight", `${profile.weight || "--"}kg`], ["Skin Tone", profile.skinTone || "--"], ["Chest", `${profile.chest || "--"}cm`]].map(([l, v]) => (
                  <div key={l} style={{ padding: "8px 12px", background: "rgba(255,255,255,0.04)", borderRadius: 8 }}>
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.35)", marginBottom: 2 }}>{l}</div>
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "#F5F0E8" }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 400, marginBottom: 16 }}>Quick Actions</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { label: "Generate an Outfit", icon: "✦", nav: "generator" },
              { label: "Add to Wardrobe", icon: "◈", nav: "wardrobe" },
              { label: "Chat with Stylist", icon: "⬡", nav: "chat" },
              { label: "Explore Trends", icon: "◯", nav: "trends" },
            ].map(a => (
              <button key={a.label} onClick={() => setActiveNav(a.nav)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, cursor: "pointer", color: "#F5F0E8", fontFamily: "'DM Sans'", fontSize: 14, textAlign: "left", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(196,168,130,0.1)"; e.currentTarget.style.borderColor = "rgba(196,168,130,0.3)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; }}>
                <span style={{ color: "#C4A882" }}>{a.icon}</span>
                {a.label}
                <span style={{ marginLeft: "auto", color: "rgba(245,240,232,0.3)" }}>→</span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Wardrobe */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: 18, fontWeight: 400 }}>Recent Items</h3>
            <span style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "#C4A882", cursor: "pointer" }} onClick={() => setActiveNav("wardrobe")}>View all →</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {wardrobe.slice(0, 3).map(item => (
              <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", background: "rgba(255,255,255,0.03)", borderRadius: 8 }}>
                <span style={{ fontSize: 24 }}>{item.emoji}</span>
                <div>
                  <div style={{ fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 400 }}>{item.name}</div>
                  <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.35)" }}>{item.type} · {item.color}</div>
                </div>
                <span className="tag" style={{ marginLeft: "auto" }}>{item.category}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// STYLE GENERATOR
// ============================================================
function GeneratorView({ form, setForm, onGenerate, isGenerating, generatedOutfit, profile, onApiClick }) {
  const up = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: 42, fontWeight: 300, marginBottom: 6 }}>Style Generator ✦</h1>
        <p style={{ fontFamily: "'DM Sans'", fontSize: 15, color: "rgba(245,240,232,0.45)" }}>Tell us the context. Our AI creates the perfect look.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 24 }}>
        {/* Controls */}
        <div className="card" style={{ padding: 28, height: "fit-content" }}>
          <h3 style={{ fontSize: 20, fontWeight: 400, marginBottom: 20 }}>Style Context</h3>
          
          {[
            { key: "occasion", label: "Occasion", options: OCCASIONS },
            { key: "weather", label: "Weather", options: WEATHERS },
            { key: "mood", label: "Mood / Vibe", options: MOODS },
          ].map(({ key, label, options }) => (
            <div key={key} style={{ marginBottom: 18 }}>
              <label style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.5)", display: "block", marginBottom: 8 }}>{label}</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {options.map(o => (
                  <button key={o} onClick={() => up(key, o)} style={{ padding: "6px 14px", borderRadius: 20, fontFamily: "'DM Sans'", fontSize: 12, cursor: "pointer", border: `1px solid ${form[key] === o ? "#C4A882" : "rgba(255,255,255,0.1)"}`, background: form[key] === o ? "rgba(196,168,130,0.2)" : "transparent", color: form[key] === o ? "#C4A882" : "rgba(245,240,232,0.45)", transition: "all 0.2s" }}>{o}</button>
                ))}
              </div>
            </div>
          ))}

          {profile && (
            <div style={{ marginTop: 4, padding: 14, background: "rgba(196,168,130,0.06)", borderRadius: 10, marginBottom: 20 }}>
              <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.4)", marginBottom: 4 }}>Personalizing for:</div>
              <div style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "#C4A882" }}>
                {profile.height}cm · {profile.weight}kg · {profile.skinTone} tone
              </div>
            </div>
          )}

          <button className="btn-gold" style={{ width: "100%", padding: "14px 0", fontSize: 15 }} onClick={onGenerate} disabled={isGenerating}>
            {isGenerating ? "✦ Generating..." : "✦ Generate Outfit"}
          </button>

          <button onClick={onApiClick} style={{ width: "100%", marginTop: 10, padding: "10px 0", background: "transparent", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, color: "rgba(245,240,232,0.35)", fontFamily: "'DM Sans'", fontSize: 12, cursor: "pointer" }}>
            ⚙ Configure Gemini API
          </button>
        </div>

        {/* Output */}
        <div>
          {isGenerating && (
            <div className="card fade-in" style={{ padding: 40, textAlign: "center" }}>
              <div style={{ fontSize: 48, marginBottom: 20, animation: "spin 2s linear infinite", display: "inline-block" }}>✦</div>
              <h3 style={{ fontSize: 24, fontWeight: 300, marginBottom: 8, color: "#C4A882" }}>Crafting your look...</h3>
              <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "rgba(245,240,232,0.4)" }}>Gemini AI is analyzing your body profile and style context</p>
              <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 24 }}>
                {["Analyzing body type", "Matching occasion", "Selecting palette", "Final styling"].map((s, i) => (
                  <div key={s} className="shimmer" style={{ padding: "6px 14px", borderRadius: 20, fontSize: 11, fontFamily: "'DM Sans'", color: "transparent", background: "rgba(196,168,130,0.15)", width: 110 }}>{s}</div>
                ))}
              </div>
            </div>
          )}

          {!isGenerating && !generatedOutfit && (
            <div className="card" style={{ padding: 60, textAlign: "center", opacity: 0.5 }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>✦</div>
              <h3 style={{ fontSize: 24, fontWeight: 300 }}>Your outfit will appear here</h3>
              <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "rgba(245,240,232,0.4)", marginTop: 8 }}>Set your preferences and hit Generate</p>
            </div>
          )}

          {generatedOutfit && !isGenerating && (
            <div className="fade-in">
              <div className="card" style={{ padding: 28, marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
                  <div>
                    <span className="tag" style={{ marginBottom: 8, display: "inline-block" }}>{form.occasion} · {form.weather}</span>
                    <h3 style={{ fontSize: 28, fontWeight: 300 }}>{generatedOutfit.vibe}</h3>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn-outline" style={{ padding: "8px 16px", fontSize: 13 }} onClick={onGenerate}>↻ Regenerate</button>
                    <button className="btn-gold" style={{ padding: "8px 16px", fontSize: 13 }}>♡ Save</button>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}>
                  {[
                    { label: "Top", value: generatedOutfit.top, icon: "👔" },
                    { label: "Bottom", value: generatedOutfit.bottom, icon: "👖" },
                    { label: "Shoes", value: generatedOutfit.shoes, icon: "👟" },
                    { label: "Accessories", value: generatedOutfit.accessories, icon: "⌚" },
                  ].map(item => (
                    <div key={item.label} style={{ padding: 18, background: "rgba(196,168,130,0.05)", border: "1px solid rgba(196,168,130,0.12)", borderRadius: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                        <span style={{ fontSize: 22 }}>{item.icon}</span>
                        <span style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "#C4A882", fontWeight: 500, letterSpacing: 0.5 }}>{item.label.toUpperCase()}</span>
                      </div>
                      <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "rgba(245,240,232,0.8)", lineHeight: 1.5 }}>{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Avatar Preview */}
              <div className="card" style={{ padding: 28 }}>
                <h4 style={{ fontSize: 18, fontWeight: 400, marginBottom: 20 }}>Outfit Preview</h4>
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "40px 0", background: "rgba(255,255,255,0.02)", borderRadius: 12 }}>
                  <div style={{ textAlign: "center" }}>
                    <svg width="140" height="230" viewBox="0 0 140 230">
                      <defs>
                        <linearGradient id="outfitBody" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#C4A882" /><stop offset="100%" stopColor="#8B6914" /></linearGradient>
                        <linearGradient id="shirtColor" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#1a1a2e" /><stop offset="100%" stopColor="#16213e" /></linearGradient>
                        <linearGradient id="pantsColor" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#0f3460" /><stop offset="100%" stopColor="#1a1a2e" /></linearGradient>
                      </defs>
                      <circle cx="70" cy="38" r="24" fill="url(#outfitBody)" />
                      <ellipse cx="70" cy="18" rx="24" ry="9" fill="#6B4226" />
                      <circle cx="62" cy="36" r="2.5" fill="rgba(0,0,0,0.4)" />
                      <circle cx="78" cy="36" r="2.5" fill="rgba(0,0,0,0.4)" />
                      <path d="M63 47 Q70 52 77 47" stroke="rgba(0,0,0,0.3)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                      {/* Shirt */}
                      <path d="M42 78 Q38 100 40 150 L100 150 Q102 100 98 78 Q84 64 70 64 Q56 64 42 78Z" fill="url(#shirtColor)" />
                      {/* Pants */}
                      <rect x="41" y="148" width="24" height="65" rx="8" fill="url(#pantsColor)" />
                      <rect x="75" y="148" width="24" height="65" rx="8" fill="url(#pantsColor)" />
                      {/* Shoes */}
                      <ellipse cx="53" cy="218" rx="16" ry="7" fill="#C4A882" opacity="0.8" />
                      <ellipse cx="87" cy="218" rx="16" ry="7" fill="#C4A882" opacity="0.8" />
                      {/* Arms */}
                      <path d="M43 80 Q24 100 26 130" stroke="url(#shirtColor)" strokeWidth="18" fill="none" strokeLinecap="round" />
                      <path d="M97 80 Q116 100 114 130" stroke="url(#shirtColor)" strokeWidth="18" fill="none" strokeLinecap="round" />
                    </svg>
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "#C4A882", marginTop: 12 }}>{generatedOutfit.vibe} Look</div>
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.3)", marginTop: 4 }}>Avatar try-on preview</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// WARDROBE VIEW
// ============================================================
function WardrobeView({ wardrobe, setWardrobe, showAdd, setShowAdd }) {
  const [filter, setFilter] = useState("All");
  const [newItem, setNewItem] = useState({ name: "", type: CLOTHING_TYPES[0], color: COLORS[0], category: "Tops" });
  const [detecting, setDetecting] = useState(false);
  const categories = ["All", "Tops", "Bottoms", "Outerwear", "Shoes", "Dresses", "Accessories"];

  const filtered = filter === "All" ? wardrobe : wardrobe.filter(w => w.category === filter);

  const addItem = () => {
    if (!newItem.name) return;
    setDetecting(true);
    setTimeout(() => {
      const detected = `${newItem.color} ${newItem.type}`;
      setWardrobe(prev => [...prev, { id: Date.now(), ...newItem, detected, emoji: "👕" }]);
      setNewItem({ name: "", type: CLOTHING_TYPES[0], color: COLORS[0], category: "Tops" });
      setShowAdd(false);
      setDetecting(false);
    }, 1500);
  };

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 42, fontWeight: 300, marginBottom: 6 }}>My Wardrobe ◈</h1>
          <p style={{ fontFamily: "'DM Sans'", fontSize: 15, color: "rgba(245,240,232,0.45)" }}>{wardrobe.length} items · AI-organized</p>
        </div>
        <button className="btn-gold" style={{ padding: "12px 24px", fontSize: 14 }} onClick={() => setShowAdd(true)}>+ Add Item</button>
      </div>

      {/* Category Filter */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {categories.map(c => (
          <button key={c} onClick={() => setFilter(c)} style={{ padding: "8px 18px", borderRadius: 20, fontFamily: "'DM Sans'", fontSize: 13, cursor: "pointer", border: `1px solid ${filter === c ? "#C4A882" : "rgba(255,255,255,0.1)"}`, background: filter === c ? "rgba(196,168,130,0.15)" : "transparent", color: filter === c ? "#C4A882" : "rgba(245,240,232,0.45)", transition: "all 0.2s" }}>{c}</button>
        ))}
      </div>

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
        {filtered.map(item => (
          <div key={item.id} className="card" style={{ padding: 20, cursor: "pointer" }}>
            <div style={{ height: 100, background: "rgba(196,168,130,0.06)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, marginBottom: 14 }}>{item.emoji}</div>
            <div style={{ fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{item.name}</div>
            <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.4)", marginBottom: 8 }}>{item.type} · {item.color}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#4CAF8C", display: "inline-block" }} />
              <span style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "#4CAF8C" }}>AI detected</span>
            </div>
            <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.3)", marginTop: 3 }}>{item.detected}</div>
          </div>
        ))}

        {/* Add new placeholder */}
        <div style={{ border: "2px dashed rgba(196,168,130,0.2)", borderRadius: 16, padding: 20, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 8, cursor: "pointer", minHeight: 200, transition: "all 0.2s" }}
          onClick={() => setShowAdd(true)}
          onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(196,168,130,0.5)"}
          onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(196,168,130,0.2)"}>
          <div style={{ fontSize: 32, color: "rgba(196,168,130,0.4)" }}>+</div>
          <div style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.3)" }}>Add Item</div>
        </div>
      </div>

      {/* Add Item Modal */}
      {showAdd && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div className="card fade-in" style={{ padding: 32, width: 420, background: "#111" }}>
            <h3 style={{ fontSize: 26, fontWeight: 400, marginBottom: 6 }}>Add to Wardrobe</h3>
            <p style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.4)", marginBottom: 24 }}>Upload a clothing item. AI will detect it automatically.</p>

            {/* Upload zone */}
            <div style={{ border: "2px dashed rgba(196,168,130,0.3)", borderRadius: 12, padding: 28, textAlign: "center", marginBottom: 20, cursor: "pointer", background: "rgba(196,168,130,0.03)" }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📷</div>
              <div style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.4)" }}>Drop image or click to upload</div>
              <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "#C4A882", marginTop: 4 }}>HuggingFace AI will auto-detect clothing type</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
              <input placeholder="Item name (e.g. White Oversized Tee)" value={newItem.name} onChange={e => setNewItem(p => ({ ...p, name: e.target.value }))} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.4)", display: "block", marginBottom: 5 }}>Type</label>
                  <select value={newItem.type} onChange={e => setNewItem(p => ({ ...p, type: e.target.value }))}>
                    {CLOTHING_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.4)", display: "block", marginBottom: 5 }}>Color</label>
                  <select value={newItem.color} onChange={e => setNewItem(p => ({ ...p, color: e.target.value }))}>
                    {COLORS.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button className="btn-gold" style={{ flex: 2, padding: "12px 0", fontSize: 14 }} onClick={addItem} disabled={detecting}>
                {detecting ? "🔍 Detecting..." : "Add Item"}
              </button>
              <button className="btn-outline" style={{ flex: 1, padding: "12px 0", fontSize: 14 }} onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// TRENDS VIEW
// ============================================================
function TrendsView({ trends, setActiveNav, setForm }) {
  const [selected, setSelected] = useState(null);

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: 42, fontWeight: 300, marginBottom: 6 }}>Trend Explorer ◯</h1>
        <p style={{ fontFamily: "'DM Sans'", fontSize: 15, color: "rgba(245,240,232,0.45)" }}>Curated fashion movements, updated by our style team.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
        {trends.map(trend => (
          <div key={trend.id} className="card" style={{ overflow: "hidden", cursor: "pointer" }} onClick={() => setSelected(trend === selected ? null : trend)}>
            <div style={{ height: 140, background: `linear-gradient(135deg, ${trend.color}22, ${trend.color}11)`, borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 30% 50%, ${trend.color}33, transparent)` }} />
              <span style={{ position: "relative", fontSize: 56 }}>
                {trend.title === "Quiet Luxury" ? "✦" : trend.title === "Dopamine Dressing" ? "◈" : trend.title === "Neo-Gorpcore" ? "⬡" : trend.title === "Coastal Grandmother" ? "◯" : trend.title === "Dark Romance" ? "◎" : "★"}
              </span>
            </div>
            <div style={{ padding: 20 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 10 }}>
                {trend.tags.map(t => <span key={t} className="tag">{t}</span>)}
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 400, marginBottom: 8, color: trend.color }}>{trend.title}</h3>
              <p style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.5)", lineHeight: 1.6, marginBottom: 14 }}>{trend.desc}</p>
              <button className="btn-gold" style={{ width: "100%", padding: "10px 0", fontSize: 13 }}
                onClick={(e) => { e.stopPropagation(); setForm(p => ({ ...p, occasion: "Casual", mood: trend.title.split(" ")[0] })); setActiveNav("generator"); }}>
                Apply to Style Generator →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// CHAT VIEW
// ============================================================
function ChatView({ messages, setMessages, input, setInput, isLoading, onSend }) {
  const bottomRef = useRef(null);
  const suggestions = ["What should I wear for a party?", "Outfit for a job interview?", "How to style my wardrobe?", "Best colors for my skin tone?"];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="fade-in" style={{ height: "calc(100vh - 64px)", display: "flex", flexDirection: "column" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 42, fontWeight: 300, marginBottom: 6 }}>AI Stylist ⬡</h1>
        <p style={{ fontFamily: "'DM Sans'", fontSize: 15, color: "rgba(245,240,232,0.45)" }}>Powered by Groq LLM · Your personal fashion advisor</p>
      </div>

      {/* Chat */}
      <div style={{ flex: 1, overflowY: "auto", padding: "4px 0", marginBottom: 16 }}>
        {messages.map((msg, i) => (
          <div key={i} className="chat-bubble-in" style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start", marginBottom: 16 }}>
            {msg.role === "assistant" && (
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #C4A882, #A8895E)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, marginRight: 12, flexShrink: 0, alignSelf: "flex-end" }}>✦</div>
            )}
            <div style={{ maxWidth: "70%", padding: "14px 18px", borderRadius: msg.role === "user" ? "20px 20px 4px 20px" : "20px 20px 20px 4px", background: msg.role === "user" ? "linear-gradient(135deg, #C4A882, #A8895E)" : "rgba(255,255,255,0.06)", border: msg.role === "user" ? "none" : "1px solid rgba(255,255,255,0.08)", color: msg.role === "user" ? "#0A0A0A" : "#F5F0E8", fontFamily: "'DM Sans'", fontSize: 14, lineHeight: 1.6 }}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 12, marginBottom: 16 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #C4A882, #A8895E)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>✦</div>
            <div style={{ padding: "14px 18px", borderRadius: "20px 20px 20px 4px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", gap: 6, alignItems: "center" }}>
              {[0, 1, 2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#C4A882", animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />)}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
          {suggestions.map(s => (
            <button key={s} onClick={() => { setInput(s); }} style={{ padding: "8px 14px", borderRadius: 20, fontFamily: "'DM Sans'", fontSize: 12, cursor: "pointer", border: "1px solid rgba(196,168,130,0.25)", background: "rgba(196,168,130,0.06)", color: "#C4A882", transition: "all 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(196,168,130,0.15)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(196,168,130,0.06)"}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ display: "flex", gap: 12 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && onSend()}
          placeholder="Ask your AI stylist anything..."
          style={{ flex: 1, fontSize: 14, padding: "14px 18px" }}
        />
        <button className="btn-gold" style={{ padding: "14px 24px", fontSize: 14, whiteSpace: "nowrap" }} onClick={onSend} disabled={isLoading}>
          {isLoading ? "..." : "Send →"}
        </button>
      </div>
    </div>
  );
}

// ============================================================
// PROFILE VIEW
// ============================================================
function ProfileView({ profile, setProfile, user }) {
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(profile || {});
  const up = (k, v) => setLocal(p => ({ ...p, [k]: v }));

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: 42, fontWeight: 300, marginBottom: 6 }}>Profile ◎</h1>
        <p style={{ fontFamily: "'DM Sans'", fontSize: 15, color: "rgba(245,240,232,0.45)" }}>Your body data and style identity</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 24 }}>
        {/* Avatar Card */}
        <div className="card" style={{ padding: 28, textAlign: "center" }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, #C4A882, #A8895E)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 600, color: "#0A0A0A", margin: "0 auto 16px" }}>
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <h3 style={{ fontSize: 22, fontWeight: 400, marginBottom: 4 }}>{user?.name || "Style User"}</h3>
          <p style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.4)", marginBottom: 20 }}>{user?.email}</p>
          <div style={{ background: "rgba(196,168,130,0.08)", border: "1px solid rgba(196,168,130,0.2)", borderRadius: 12, padding: "12px 16px", marginBottom: 16 }}>
            <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "#C4A882", marginBottom: 4 }}>Style Score</div>
            <div style={{ fontSize: 36, fontWeight: 300, color: "#C4A882" }}>94</div>
            <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.35)" }}>Top 8% of users</div>
          </div>
          <button className="btn-outline" style={{ width: "100%", padding: "10px 0", fontSize: 13 }} onClick={() => setEditing(!editing)}>
            {editing ? "Cancel" : "Edit Profile"}
          </button>
        </div>

        {/* Data */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 400 }}>Body Measurements</h3>
              {editing && <button className="btn-gold" style={{ padding: "8px 20px", fontSize: 13 }} onClick={() => { setProfile(local); setEditing(false); }}>Save Changes</button>}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
              {[["height", "Height (cm)"], ["weight", "Weight (kg)"], ["chest", "Chest (cm)"], ["waist", "Waist (cm)"], ["shoulders", "Shoulders (cm)"], ["hips", "Hips (cm)"]].map(([k, l]) => (
                <div key={k} style={{ padding: "14px 16px", background: "rgba(255,255,255,0.04)", borderRadius: 10 }}>
                  <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.35)", marginBottom: 6 }}>{l}</div>
                  {editing ? (
                    <input value={local[k] || ""} onChange={e => up(k, e.target.value)} type="number" style={{ padding: "6px 10px", fontSize: 14 }} />
                  ) : (
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 20, fontWeight: 300, color: "#C4A882" }}>{profile?.[k] || "--"}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 20, fontWeight: 400, marginBottom: 16 }}>Skin Tone</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {SKIN_TONES.map(t => (
                <button key={t} onClick={() => editing && up("skinTone", t)} style={{ padding: "8px 16px", borderRadius: 20, fontFamily: "'DM Sans'", fontSize: 13, cursor: editing ? "pointer" : "default", border: `1px solid ${(editing ? local : profile)?.skinTone === t ? "#C4A882" : "rgba(255,255,255,0.1)"}`, background: (editing ? local : profile)?.skinTone === t ? "rgba(196,168,130,0.2)" : "transparent", color: (editing ? local : profile)?.skinTone === t ? "#C4A882" : "rgba(245,240,232,0.45)", transition: "all 0.2s" }}>{t}</button>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 20, fontWeight: 400, marginBottom: 16 }}>AI Integration Status</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { name: "Gemini AI (Outfit Generation)", status: "Demo Mode", ok: false },
                { name: "HuggingFace (Clothing Detection)", status: "Demo Mode", ok: false },
                { name: "Groq LLM (Stylist Chat)", status: "Demo Mode", ok: false },
                { name: "Firebase Auth", status: "Connected", ok: true },
                { name: "PostgreSQL Database", status: "Connected", ok: true },
              ].map(s => (
                <div key={s.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: 8 }}>
                  <span style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.7)" }}>{s.name}</span>
                  <span style={{ fontFamily: "'DM Sans'", fontSize: 12, color: s.ok ? "#4CAF8C" : "#C4A882", background: s.ok ? "rgba(76,175,140,0.1)" : "rgba(196,168,130,0.1)", padding: "3px 10px", borderRadius: 12 }}>{s.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// ADMIN PANEL
// ============================================================
function AdminPanel({ onBack, trends, users, wardrobe }) {
  const [view, setView] = useState("overview");
  const [newTrend, setNewTrend] = useState({ title: "", desc: "", tags: "" });

  return (
    <div style={{ fontFamily: "'Cormorant Garamond', serif", background: "#0A0A0A", minHeight: "100vh", color: "#F5F0E8" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400&family=DM+Sans:wght@300;400;500&display=swap'); * { box-sizing: border-box; margin:0; padding:0; } input, select, textarea { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: #F5F0E8; font-family: 'DM Sans', sans-serif; padding: 10px 14px; outline: none; width: 100%; transition: border 0.2s; font-size: 14px; } input:focus, select:focus, textarea:focus { border-color: #C4A882; } input::placeholder, textarea::placeholder { color: rgba(245,240,232,0.3); } .btn-gold { background: linear-gradient(135deg, #C4A882, #A8895E); color: #0A0A0A; border: none; border-radius: 8px; cursor: pointer; font-family: 'DM Sans'; font-weight: 600; transition: all 0.2s; } .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; } @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } } .fade-in { animation: fadeIn 0.4s ease forwards; }`}</style>

      <div style={{ display: "flex" }}>
        {/* Admin sidebar */}
        <aside style={{ width: 240, background: "#0D0D0D", borderRight: "1px solid rgba(255,255,255,0.06)", minHeight: "100vh", padding: "28px 0" }}>
          <div style={{ padding: "0 24px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: 2, color: "#C4A882" }}>ADMIN PANEL</div>
            <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.3)", marginTop: 3 }}>StyleSense Control</div>
          </div>
          <div style={{ padding: "0 12px" }}>
            {[["overview", "⊞", "Overview"], ["trends", "◯", "Manage Trends"], ["users", "◎", "Users"], ["wardrobe", "◈", "Wardrobe Items"]].map(([id, icon, label]) => (
              <button key={id} onClick={() => setView(id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", marginBottom: 3, background: view === id ? "rgba(196,168,130,0.12)" : "transparent", color: view === id ? "#C4A882" : "rgba(245,240,232,0.45)", fontFamily: "'DM Sans'", fontSize: 13, textAlign: "left" }}>
                <span>{icon}</span>{label}
              </button>
            ))}
            <hr style={{ border: "none", borderTop: "1px solid rgba(255,255,255,0.06)", margin: "12px 4px" }} />
            <button onClick={onBack} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", background: "transparent", color: "rgba(245,240,232,0.35)", fontFamily: "'DM Sans'", fontSize: 13, textAlign: "left" }}>
              ← Back to App
            </button>
          </div>
        </aside>

        {/* Admin main */}
        <main style={{ flex: 1, padding: "36px 40px" }}>
          {view === "overview" && (
            <div className="fade-in">
              <h1 style={{ fontSize: 38, fontWeight: 300, marginBottom: 28 }}>Overview</h1>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
                {[["Total Users", users.length, "◎"], ["Wardrobe Items", wardrobe.length, "◈"], ["Active Trends", trends.length, "◯"], ["Outfits Generated", 247, "✦"]].map(([l, v, icon]) => (
                  <div key={l} className="card" style={{ padding: "20px 24px" }}>
                    <div style={{ fontSize: 22, color: "#C4A882", marginBottom: 8 }}>{icon}</div>
                    <div style={{ fontSize: 34, fontWeight: 300, marginBottom: 4 }}>{v}</div>
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.4)" }}>{l}</div>
                  </div>
                ))}
              </div>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 20, fontWeight: 400, marginBottom: 16 }}>System Status</h3>
                {[["PostgreSQL Database", "Online", true], ["FastAPI Backend", "Online", true], ["Gemini AI Integration", "Awaiting API Key", false], ["HuggingFace Models", "Awaiting API Key", false], ["Groq LLM", "Awaiting API Key", false]].map(([name, status, ok]) => (
                  <div key={name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <span style={{ fontFamily: "'DM Sans'", fontSize: 14 }}>{name}</span>
                    <span style={{ fontFamily: "'DM Sans'", fontSize: 12, color: ok ? "#4CAF8C" : "#FF9B6B", background: ok ? "rgba(76,175,140,0.1)" : "rgba(255,155,107,0.1)", padding: "3px 12px", borderRadius: 12 }}>{status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === "trends" && (
            <div className="fade-in">
              <h1 style={{ fontSize: 38, fontWeight: 300, marginBottom: 28 }}>Manage Trends</h1>
              <div className="card" style={{ padding: 24, marginBottom: 24 }}>
                <h3 style={{ fontSize: 20, fontWeight: 400, marginBottom: 16 }}>Add New Trend</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <input placeholder="Trend title" value={newTrend.title} onChange={e => setNewTrend(p => ({ ...p, title: e.target.value }))} />
                  <textarea placeholder="Trend description" rows={3} value={newTrend.desc} onChange={e => setNewTrend(p => ({ ...p, desc: e.target.value })) } style={{ resize: "vertical" }} />
                  <input placeholder="Tags (comma-separated)" value={newTrend.tags} onChange={e => setNewTrend(p => ({ ...p, tags: e.target.value }))} />
                  <button className="btn-gold" style={{ padding: "12px 0", fontSize: 14 }} onClick={() => setNewTrend({ title: "", desc: "", tags: "" })}>+ Add Trend</button>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {trends.map(t => (
                  <div key={t.id} className="card" style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.color, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "'DM Sans'", fontSize: 15, fontWeight: 500 }}>{t.title}</div>
                      <div style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.4)", marginTop: 2 }}>{t.desc.substring(0, 80)}...</div>
                    </div>
                    <div style={{ display: "flex", gap: 5 }}>{t.tags.map(tg => <span key={tg} style={{ background: "rgba(196,168,130,0.1)", border: "1px solid rgba(196,168,130,0.25)", color: "#C4A882", borderRadius: 12, padding: "2px 8px", fontSize: 11, fontFamily: "'DM Sans'" }}>{tg}</span>)}</div>
                    <button style={{ background: "rgba(255,100,100,0.1)", border: "1px solid rgba(255,100,100,0.2)", color: "#FF6B6B", borderRadius: 6, padding: "5px 12px", cursor: "pointer", fontFamily: "'DM Sans'", fontSize: 12 }}>Remove</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === "users" && (
            <div className="fade-in">
              <h1 style={{ fontSize: 38, fontWeight: 300, marginBottom: 28 }}>Users</h1>
              <div className="card" style={{ padding: 24 }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                      {["User", "Email", "Wardrobe", "Status", "Action"].map(h => (
                        <th key={h} style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "rgba(245,240,232,0.4)", fontWeight: 500, textAlign: "left", padding: "8px 12px", letterSpacing: 1 }}>{h.toUpperCase()}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[...users, { name: "Demo User", email: "user@demo.com" }].map((u, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                        <td style={{ padding: "14px 12px", fontFamily: "'DM Sans'", fontSize: 14 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #C4A882, #A8895E)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#0A0A0A", fontWeight: 600 }}>{u.name[0]}</div>
                            {u.name}
                          </div>
                        </td>
                        <td style={{ padding: "14px 12px", fontFamily: "'DM Sans'", fontSize: 13, color: "rgba(245,240,232,0.5)" }}>{u.email}</td>
                        <td style={{ padding: "14px 12px", fontFamily: "'DM Sans'", fontSize: 14 }}>{Math.floor(Math.random() * 15) + 2} items</td>
                        <td style={{ padding: "14px 12px" }}><span style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "#4CAF8C", background: "rgba(76,175,140,0.1)", padding: "3px 10px", borderRadius: 12 }}>Active</span></td>
                        <td style={{ padding: "14px 12px" }}>
                          <button style={{ background: "rgba(255,100,100,0.08)", border: "1px solid rgba(255,100,100,0.15)", color: "#FF6B6B", borderRadius: 6, padding: "4px 12px", cursor: "pointer", fontFamily: "'DM Sans'", fontSize: 12 }}>Suspend</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {view === "wardrobe" && (
            <div className="fade-in">
              <h1 style={{ fontSize: 38, fontWeight: 300, marginBottom: 28 }}>Wardrobe Items</h1>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
                {wardrobe.map(item => (
                  <div key={item.id} className="card" style={{ padding: 16 }}>
                    <div style={{ height: 80, background: "rgba(196,168,130,0.06)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, marginBottom: 12 }}>{item.emoji}</div>
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 500, marginBottom: 3 }}>{item.name}</div>
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "rgba(245,240,232,0.4)" }}>{item.type} · {item.color}</div>
                    <div style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "#C4A882", marginTop: 6 }}>{item.detected}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
