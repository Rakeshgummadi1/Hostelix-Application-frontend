import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { TestimonialsColumn } from "../../components/ui/testimonials-columns-1";

// ============ BACKGROUND PATHS COMPONENT ============
function FloatingPaths({ position }) {
  const paths = Array.from({ length: 36 }, (_, i) => ({
    id: i,
    d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${380 - i * 5 * position
      } -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${152 - i * 5 * position
      } ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${684 - i * 5 * position
      } ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
    color: `rgba(15,23,42,${0.1 + i * 0.03})`,
    width: 0.5 + i * 0.03,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none">
      <svg className="w-full h-full" viewBox="0 0 696 316" fill="none">
        <title>Background Paths</title>
        {paths.map((path) => (
          <motion.path
            key={path.id}
            d={path.d}
            stroke="currentColor"
            strokeWidth={path.width}
            strokeOpacity={0.1 + path.id * 0.03}
            initial={{ pathLength: 0.3, opacity: 0.6 }}
            animate={{
              pathLength: 1,
              opacity: [0.3, 0.6, 0.3],
              pathOffset: [0, 1, 0],
            }}
            transition={{
              duration: 25,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
          />
        ))}
      </svg>
    </div>
  );
}

const testimonials = [
  {
    text: "Managing our PG has never felt this calm and organized.",
    image: "https://randomuser.me/api/portraits/women/1.jpg",
    name: "Ananya Rao",
    role: "PG Owner",
  },
  {
    text: "Payments and complaints are now transparent and stress-free.",
    image: "https://randomuser.me/api/portraits/men/2.jpg",
    name: "Rahul Verma",
    role: "Resident",
  },
  {
    text: "Finding a PG became simple and trustworthy.",
    image: "https://randomuser.me/api/portraits/women/3.jpg",
    name: "Sneha Iyer",
    role: "Student",
  },
  {
    text: "The interface feels calm, modern, and human.",
    image: "https://randomuser.me/api/portraits/men/4.jpg",
    name: "Arjun Mehta",
    role: "Startup Founder",
  },
  {
    text: "Everything is where I expect it to be.",
    image: "https://randomuser.me/api/portraits/women/5.jpg",
    name: "Pooja Sharma",
    role: "Working Professional",
  },
  {
    text: "No learning curve. Just works.",
    image: "https://randomuser.me/api/portraits/men/6.jpg",
    name: "Karthik R",
    role: "Hostel Manager",
  },
  {
    text: "Clean design makes daily usage pleasant.",
    image: "https://randomuser.me/api/portraits/women/7.jpg",
    name: "Neha Kapoor",
    role: "Resident",
  },
  {
    text: "This feels built for people, not machines.",
    image: "https://randomuser.me/api/portraits/men/8.jpg",
    name: "Siddharth Jain",
    role: "Entrepreneur",
  },
  {
    text: "Calm UI reduced our operational stress.",
    image: "https://randomuser.me/api/portraits/women/9.jpg",
    name: "Meera Nair",
    role: "PG Owner",
  },
];

const firstColumn = testimonials.slice(0, 3);
const secondColumn = testimonials.slice(3, 6);
const thirdColumn = testimonials.slice(6, 9);

const LandingPage = () => {
  const [mouseGradientStyle, setMouseGradientStyle] = useState({
    left: "0px",
    top: "0px",
    opacity: 0,
  });
  const [ripples, setRipples] = useState([]);
  const [serenityScrolled, setSerenityScrolled] = useState(false);
  const floatingElementsRef = useRef([]);

  const [openFeature, setOpenFeature] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  /* Add Google Fonts */
  useEffect(() => {
    const link = document.createElement("link");
    link.href =
      "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Playfair+Display:wght@700;900&family=Outfit:wght@400;500;600;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  /* ---------------- IMAGE WHEEL ---------------- */
  const images = [
    "https://content.jdmagicbox.com/comp/def_content/hostel-for-students/8aec47a1b4-hostel-for-students-1-q2rrw.jpg",
    "https://cf.bstatic.com/xdata/images/hotel/max1024x768/476903585.jpg?k=d669db6b38a6fcbea669358ae9035a006ef3e09aad54abfad3f8aa605cfece78&o=",
    "https://artfulliving.com/wp-content/uploads/2023/12/LUXURY-HOSTEL_MIAMI.png",
    "https://images.unsplash.com/photo-1554995207-c18c203602cb",
    "https://artfulliving.com/wp-content/uploads/2023/12/LUXURY-HOSTEL_PARIS-1.png",
  ];

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMouseGradientStyle({
        left: `${e.clientX}px`,
        top: `${e.clientY}px`,
        opacity: 1,
      });
    };
    const handleMouseLeave = () =>
      setMouseGradientStyle((p) => ({ ...p, opacity: 0 }));

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  useEffect(() => {
    const animateWords = () => {
      const words = document.querySelectorAll(".word-animate");

      words.forEach((word) => {
        const delay = Number(word.dataset.delay || 0);
        word.style.animation = "none";
        word.offsetHeight;

        setTimeout(() => {
          word.style.animation = "word-appear 0.8s ease-out forwards";
        }, delay);
      });
    };

    const timer = setTimeout(animateWords, 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      const id = Date.now();
      setRipples((p) => [...p, { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setRipples((p) => p.filter((r) => r.id !== id));
      }, 1000);
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll(".floating-element-animate");
    floatingElementsRef.current = Array.from(elements);

    const onScroll = () => {
      if (!serenityScrolled) {
        setSerenityScrolled(true);
        floatingElementsRef.current.forEach((el, i) => {
          setTimeout(() => {
            if (el) {
              el.style.animationPlayState = "running";
              el.style.opacity = "";
            }
          }, i * 120);
        });
      }
    };

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [serenityScrolled]);

  /* -------- BUILT FOR EVERYONE ANIMATION -------- */
  const builtForRef = useRef(null);
  const [showLines, setShowLines] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShowLines(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );

    if (builtForRef.current) observer.observe(builtForRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="min-h-screen bg-[#F6F5FF]"
      style={{ fontFamily: "'Outfit', sans-serif" }}
    >
      {/* Custom Styles */}
      <style>{`
  :root {
    --bg-main: #F6F5FF;
    --bg-soft: #EEE9FF;
    --white: #FFFFFF;
    --lavender: #A78BFA;
    --plum: #7C3AED;
    --text-dark: #1F2937;
    --text-muted: #6B7280;
    --border-light: #E5E7EB;
  }

  body {
    background: var(--bg-main);
    color: var(--text-dark);
  }

  .heading {
    font-family: 'Playfair Display', serif;
    color: var(--text-dark);
  }

  .muted {
    color: var(--text-muted);
  }

  /* ===== NAVBAR ENHANCEMENTS ===== */
  .nav-scrolled {
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(16px);
    box-shadow: 0 4px 24px rgba(124, 58, 237, 0.08);
    border-bottom: 1px solid rgba(167, 139, 250, 0.1);
  }

  .nav-link {
    color: var(--text-dark);
    position: relative;
    transition: all 0.3s ease;
    padding: 0.5rem 0;
  }

  .nav-link::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 50%;
    width: 0;
    height: 2px;
    background: linear-gradient(90deg, var(--plum), var(--lavender));
    transition: all 0.3s ease;
    transform: translateX(-50%);
  }

  .nav-link:hover {
    color: var(--plum);
  }

  .nav-link:hover::after {
    width: 100%;
  }

  /* ===== LOGIN DROPDOWN ===== */
  .dropdown-menu {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(167, 139, 250, 0.2);
    box-shadow: 0 10px 40px rgba(124, 58, 237, 0.15);
  }

  .dropdown-item {
    transition: all 0.2s ease;
    position: relative;
    overflow: hidden;
  }

  .dropdown-item::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    width: 3px;
    background: linear-gradient(180deg, var(--plum), var(--lavender));
    transform: scaleY(0);
    transition: transform 0.2s ease;
  }

  .dropdown-item:hover::before {
    transform: scaleY(1);
  }

  .dropdown-item:hover {
    background: var(--bg-soft);
    padding-left: 1.5rem;
  }

  /* ===== BUTTONS ===== */
  .btn-primary {
    background: linear-gradient(135deg, var(--plum), var(--lavender));
    color: white;
    border-radius: 14px;
    font-weight: 700;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }

  .btn-primary::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
    transition: left 0.5s ease;
  }

  .btn-primary:hover::before {
    left: 100%;
  }

  .btn-primary:hover {
    transform: translateY(-2px) scale(1.02);
    box-shadow: 0 12px 35px rgba(124, 58, 237, 0.3);
  }

  .btn-outline {
    border: 2px solid var(--lavender);
    color: var(--plum);
    background: transparent;
    border-radius: 14px;
    font-weight: 700;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }

  .btn-outline::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    border-radius: 50%;
    background: var(--bg-soft);
    transform: translate(-50%, -50%);
    transition: width 0.4s ease, height 0.4s ease;
  }

  .btn-outline:hover::before {
    width: 400px;
    height: 400px;
  }

  .btn-outline:hover {
    border-color: var(--plum);
  }

  .btn-outline span {
    position: relative;
    z-index: 1;
  }

  .section-soft {
    background: linear-gradient(180deg, var(--bg-main), var(--bg-soft));
  }

  .section-plum {
    background: linear-gradient(135deg, var(--plum), var(--lavender));
    color: white;
  }

  .image-frame {
    border-radius: 24px;
    border: 1px solid var(--border-light);
    box-shadow: 0 20px 40px rgba(0,0,0,0.08);
    overflow: hidden;
  }

  /* ===== ANIMATIONS ===== */
  @keyframes word-appear {
    0% { opacity:0; transform:translateY(30px) scale(.9); filter:blur(10px); }
    100% { opacity:1; transform:none; filter:none; }
  }

  @keyframes pulse-glow {
    0%,100% { opacity:.15; }
    50% { opacity:.4; }
  }

  @keyframes float {
    0%,100% { transform:translate(0); opacity:.3; }
    50% { transform:translate(-8px,-12px); opacity:.7; }
  }

  @keyframes shimmer {
    0% { background-position: -1000px 0; }
    100% { background-position: 1000px 0; }
  }

  @keyframes bounce-subtle {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }

  @keyframes rotate-slow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @keyframes scale-pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }

  .word-animate { 
    opacity:0; 
    display:inline-block; 
    margin:0 .15em; 
  }

  .floating-element-animate {
    width:3px; 
    height:3px; 
    border-radius:50%;
    background:#A78BFA;
    position:absolute;
    animation:float 4s ease-in-out infinite;
    animation-play-state:paused;
  }

  .ripple-effect {
    position:fixed;
    width:6px; 
    height:6px;
    border-radius:50%;
    background:rgba(167,139,250,.5);
    transform:translate(-50%,-50%);
    animation:pulse-glow 1s ease-out forwards;
    pointer-events:none;
    z-index:50;
  }

  #mouse-gradient-react {
    position:fixed;
    pointer-events:none;
    border-radius:9999px;
    background:radial-gradient(circle, rgba(167,139,250,.15), transparent 70%);
    transform:translate(-50%,-50%);
  }

  .glass-card {
    background: rgba(255, 255, 255, 0.7);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(167, 139, 250, 0.25);
    border-radius: 24px;
    box-shadow: 0 20px 40px rgba(124, 58, 237, 0.08);
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .glass-card:hover {
    box-shadow: 0 30px 60px rgba(124, 58, 237, 0.15);
    border-color: rgba(167, 139, 250, 0.4);
  }

  .gradient-text {
    background: linear-gradient(135deg, #7C3AED, #A78BFA);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  /* ===== FEATURE CARD ANIMATIONS ===== */
  .feature-card {
    position: relative;
  }

  .feature-card::before {
    content: '';
    position: absolute;
    inset: -2px;
    border-radius: 25px;
    padding: 2px;
    background: linear-gradient(135deg, transparent, var(--lavender), transparent);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  .feature-card:hover::before {
    opacity: 1;
  }

  .learn-more-btn {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .learn-more-btn .arrow {
    transition: transform 0.3s ease;
  }

  .learn-more-btn:hover .arrow {
    transform: translateX(4px);
  }

  /* ===== STATS ANIMATION ===== */
  @keyframes count-up {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .stat-item {
    animation: count-up 0.6s ease-out forwards;
  }

  .stat-item:nth-child(1) { animation-delay: 0.1s; }
  .stat-item:nth-child(2) { animation-delay: 0.2s; }
  .stat-item:nth-child(3) { animation-delay: 0.3s; }

  /* ===== DECORATIVE ELEMENTS ===== */
  .bg-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.3;
    animation: blob-float 20s ease-in-out infinite;
  }

  @keyframes blob-float {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33% { transform: translate(30px, -50px) scale(1.1); }
    66% { transform: translate(-20px, 30px) scale(0.9); }
  }

  .shine-effect {
    position: relative;
    overflow: hidden;
  }

  .shine-effect::after {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: linear-gradient(
      45deg,
      transparent 30%,
      rgba(255, 255, 255, 0.3) 50%,
      transparent 70%
    );
    transform: translateX(-100%) translateY(-100%) rotate(45deg);
    animation: shine 3s ease-in-out infinite;
  }

  @keyframes shine {
    0% { transform: translateX(-100%) translateY(-100%) rotate(45deg); }
    100% { transform: translateX(100%) translateY(100%) rotate(45deg); }
  }
`}</style>

      {/* ================= NAVBAR ================= */}
      <header
        className={`fixed top-0 w-full z-50 transition-all duration-300
    ${scrolled ? "nav-scrolled" : ""}
  `}
      >
        <div className="max-w-7xl mx-auto px-10 py-4 flex justify-between items-center">
          {/* LOGO */}
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-bold cursor-pointer"
            style={{
              fontFamily: "'Great Vibes', cursive",
              color: "var(--plum)",
            }}
          >
            Hostelix
          </motion.h1>

          <nav className="hidden md:flex gap-8 items-center">
            <motion.a
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              href="#"
              className="nav-link"
            >
              Home
            </motion.a>
            <motion.a
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              href="#feature"
              className="nav-link"
            >
              Features
            </motion.a>

            <motion.div
  initial={{ opacity: 0, y: -10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.3 }}
>
  <Link
    to="/login"
    className="btn-primary px-6 py-2 rounded-xl text-sm font-semibold"
  >
    Login
  </Link>
</motion.div>

            
          </nav>
        </div>
      </header>

      {/* ================= HERO WITH BACKGROUND PATHS ================= */}
      <section className="pt-32 pb-28 section-soft relative overflow-hidden">
        {/* BACKGROUND PATHS ANIMATION */}
        <div className="absolute inset-0 text-[#8E4585]/10">
          <FloatingPaths position={1} />
        </div>

        <div className="absolute inset-0 text-[#8E4585]/20">
          <FloatingPaths position={-1} />
        </div>

        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row items-center gap-16 relative z-10">
          {/* TEXT */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 text-center md:text-left"
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-block mb-4 px-4 py-2 rounded-full bg-white text-sm font-semibold shadow-sm shine-effect"
            >
              🌸 Digital PG Management Platform
            </motion.span>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="heading text-5xl md:text-6xl font-black leading-tight"
            >
              Simplify Hostel &
              <br />
              <span style={{ color: "var(--plum)" }}>PG Management</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-6 text-lg muted max-w-xl leading-relaxed"
            >
              From room allocation to payment tracking, manage your PG or hostel
              business with our all-in-one platform. Join thousands of property
              owners who trust <b>Hostelix</b>.
              <br />
              <strong>
                <em>No more registers. No more confusion.</em>
              </strong>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-10 flex gap-5 justify-center md:justify-start"
            >
              <button className="btn-primary px-8 py-4">
                Register Your PG →
              </button>

              <button className="btn-outline px-8 py-4">
                <span>Search PGs 🔍</span>
              </button>
            </motion.div>

            {/* STATS */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-12 flex gap-10 justify-center md:justify-start"
            >
              <div className="stat-item opacity-0">
                <div
                  className="text-3xl font-bold"
                  style={{ color: "var(--plum)" }}
                >
                  500+
                </div>
                <div className="text-sm muted">PGs Listed</div>
              </div>

              <div className="stat-item opacity-0">
                <div
                  className="text-3xl font-bold"
                  style={{ color: "var(--plum)" }}
                >
                  10K+
                </div>
                <div className="text-sm muted">Happy Residents</div>
              </div>

              <div className="stat-item opacity-0">
                <div
                  className="text-3xl font-bold"
                  style={{ color: "var(--plum)" }}
                >
                  98%
                </div>
                <div className="text-sm muted">Satisfaction</div>
              </div>
            </motion.div>
          </motion.div>

          {/* IMAGE WHEEL */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 flex justify-center"
          >
            <div className="relative w-[520px] h-[360px] image-frame">
              {images.map((img, index) => {
                const diff =
                  (index - activeIndex + images.length) % images.length;

                let classes =
                  "absolute inset-0 w-full h-full object-cover rounded-2xl transition-all duration-700";

                if (diff === 0) {
                  classes += " opacity-100 scale-100 z-20";
                } else if (diff === 1) {
                  classes += " opacity-40 scale-95 -translate-y-16 z-10";
                } else {
                  classes += " opacity-0 scale-90 translate-y-24 z-0";
                }

                return (
                  <img
                    key={index}
                    src={img}
                    alt={`PG ${index + 1}`}
                    className={classes}
                  />
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ========== BUILT FOR EVERYONE ========== */}
      <section className="relative py-20 overflow-hidden bg-gradient-to-br from-[#F6F5FF] via-[#EEE9FF] to-[#F6F5FF]">
        <div className="relative px-8 z-10">
          {/* HEADING WITH LINES */}
          <div
            ref={builtForRef}
            className="flex items-center justify-center gap-6 mb-16"
          >
            <div
              className={`h-[3px] bg-[#A78BFA] transition-all duration-1500
          ${showLines ? "w-32 opacity-100" : "w-0 opacity-0"}`}
            />

            <h3 className="text-2xl font-bold text-[#1F2937] whitespace-nowrap">
              Built for <span className="text-[#7C3AED]">Everyone</span>
            </h3>

            <div
              className={`h-[3px] bg-[#A78BFA] transition-all duration-1500
          ${showLines ? "w-32 opacity-100" : "w-0 opacity-0"}`}
            />
          </div>

          {/* CARDS */}
          <div className="grid gap-8 md:grid-cols-3 max-w-6xl mx-auto">
            {[
              {
                title: "PG Owners",
                text: "Track payments, manage rooms, and resolve complaints easily.",
                gradient: "from-orange-400 to-pink-500",
                icon: "✔",
              },
              {
                title: "Residents",
                text: "View payments, raise complaints, and get reminders on time.",
                gradient: "from-purple-400 to-pink-400",
                icon: "🤝",
              },
              {
                title: "Public Users",
                text: "Find nearby PGs quickly with accurate information.",
                gradient: "from-orange-400 to-purple-400",
                icon: "🏠",
              },
            ].map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                whileHover={{ y: -8 }}
                className="glass-card rounded-3xl p-8 pt-16 relative"
              >
                {/* ICON */}
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] flex items-center justify-center shadow-md text-white text-2xl"
                >
                  {card.icon}
                </motion.div>

                <h4 className="text-lg font-semibold text-[#1F2937] text-center">
                  {card.title}
                </h4>

                <p className="mt-3 text-[#6B7280] text-center text-sm">
                  {card.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= DIGITAL SERENITY ================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F6F1FF] via-white to-[#F2ECFF]">
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="gridSerenity"
              width="60"
              height="60"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 60 0 L 0 0 0 60"
                fill="none"
                stroke="rgba(167,139,250,0.15)"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#gridSerenity)" />
        </svg>

        <div
          className="floating-element-animate"
          style={{ top: "25%", left: "15%" }}
        />
        <div
          className="floating-element-animate"
          style={{ top: "60%", left: "85%" }}
        />
        <div
          className="floating-element-animate"
          style={{ top: "40%", left: "10%" }}
        />
        <div
          className="floating-element-animate"
          style={{ top: "75%", left: "90%" }}
        />

        <div className="relative z-10 flex flex-col items-center px-6 py-14">

          <div className="relative z-10 max-w-4xl mx-auto text-center py-24">
            <p className="text-sm uppercase tracking-[0.3em] text-[#8B7FB5] mb-6">
              <span className="word-animate" data-delay="0">
                Designed
              </span>{" "}
              <span className="word-animate" data-delay="200">
                for
              </span>{" "}
              <span className="word-animate" data-delay="400">
                clarity
              </span>
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-light leading-tight text-[#3F3A56]">
              <span className="word-animate" data-delay="700">
                Because management should feel peaceful.
              </span>
            </h2>

            <p className="mt-8 text-lg text-[#6D668E] leading-relaxed">
              <span className="word-animate block" data-delay="1800">
                Every day in a hostel comes with movement —
              </span>

              <span className="word-animate block" data-delay="1950">
                people checking in, paying rent, raising concerns, moving rooms.
              </span>

              <span className="block h-4" />

              <span className="word-animate block" data-delay="2200">
                Hostelix brings all of that into one calm space.
              </span>

              <span className="word-animate block" data-delay="2350">
                Everything visible.
              </span>

              <span className="word-animate block" data-delay="2500">
                Everything organized.
              </span>

              <span className="word-animate block" data-delay="2650">
                Nothing overwhelming.
              </span>
            </p>
          </div>

          <div className="text-center">
            <h2 className="text-xs font-mono font-light uppercase tracking-[0.2em] text-[#6B5CA5] opacity-80">
              <span className="word-animate" data-delay="0">
                Designed for real people. Not dashboards.
              </span>

            </h2>
            <div className="mt-4 w-16 h-px bg-gradient-to-r from-transparent via-[#A78BFA] to-transparent opacity-40 mx-auto" />
          </div>
        </div>

        <div
          id="mouse-gradient-react"
          className="w-72 h-72 blur-3xl"
          style={{
            left: mouseGradientStyle.left,
            top: mouseGradientStyle.top,
            opacity: mouseGradientStyle.opacity,
          }}
        />

        {ripples.map((r) => (
          <div
            key={r.id}
            className="ripple-effect"
            style={{ left: r.x, top: r.y }}
          />
        ))}
      </section>

      {/* ================= FEATURES ================= */}
      <section
        id="feature"
        className="py-28 bg-gradient-to-b from-[#F6F5FF] to-[#EEE9FF] relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-8 relative z-10">
          {/* HEADING */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <div className="inline-block mb-4 px-5 py-2 rounded-full border border-[#A78BFA]/40 bg-[#EEE9FF]">
              <span className="text-[#7C3AED] text-sm font-semibold">
                ✨ POWERFUL FEATURES
              </span>
            </div>

            <h3
              className="text-5xl font-black text-[#1F2937] mb-6"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Features That Make
              <br />
              <span className="text-[#7C3AED]">Management Effortless</span>
            </h3>

            <p className="text-[#6B7280] text-lg max-w-2xl mx-auto leading-relaxed">
              Built to eliminate manual work and bring clarity to hostel and PG
              operations with modern technology.
            </p>
          </motion.div>

          {/* FEATURES GRID */}
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                title: "Smart Bed Allocation",
                desc: "AI-powered room assignment that prevents conflicts and maximizes occupancy efficiency.",
                extra:
                  "Automatically handles check-ins, check-outs, reassignments, late payments, penalty calculations, occupancy analytics, and historical room usage data.",
                icon: "🛏️",
                accent: "lavender",
              },
              {
                title: "Payment Tracking",
                desc: "Real-time payment monitoring with automated reminders and clear reports.",
                extra:
                  "Track pending dues, export reports, and send reminders automatically to residents.",
                icon: "💳",
                accent: "plum",
              },
              {
                title: "Complaint Management",
                desc: "Streamlined ticketing system with status tracking and faster resolution.",
                extra:
                  "Residents raise tickets, owners assign staff, and everyone sees real-time updates.",
                icon: "🛠️",
                accent: "lavender",
              },
              {
                title: "Multi-Role Access",
                desc: "Role-based dashboards for owners, staff, and residents.",
                extra:
                  "Each role sees exactly what they need — nothing more, nothing less.",
                icon: "👥",
                accent: "plum",
              },
              {
                title: "PG Discovery",
                desc: "Search and filter verified PGs with accurate details and photos.",
                extra:
                  "Smart filters help users find PGs by budget, location, and amenities.",
                icon: "📍",
                accent: "lavender",
              },
              {
                title: "Secure Platform",
                desc: "JWT authentication, encrypted data, and scalable backend.",
                extra:
                  "Built with security-first principles and future scalability in mind.",
                icon: "🔒",
                accent: "plum",
              },
            ].map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="feature-card glass-card rounded-3xl p-8 relative overflow-hidden group cursor-pointer"
              >
                {/* Hover background gradient */}
                <div
                  className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500
              ${f.accent === "lavender" && "bg-gradient-to-br from-[#A78BFA] to-[#DDD6FE]"}
              ${f.accent === "plum" && "bg-gradient-to-br from-[#7C3AED] to-[#C4B5FD]"}
            `}
                />

                {/* ICON */}
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 10 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className={`w-16 h-16 rounded-xl flex items-center justify-center text-3xl mb-6
              ${f.accent === "lavender" && "bg-[#EEE9FF] text-[#7C3AED]"}
              ${f.accent === "plum" && "bg-[#F3E8FF] text-[#7C3AED]"}
            `}
                >
                  {f.icon}
                </motion.div>

                {/* TITLE */}
                <h4 className="text-xl font-bold text-[#1F2937] mb-3">
                  {f.title}
                </h4>

                {/* DESCRIPTION */}
                <p className="text-[#6B7280] text-sm leading-relaxed">
                  {f.desc}
                </p>

                {/* EXPANDED CONTENT - FIXED ANIMATION */}
                <AnimatePresence>
                  {openFeature === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <motion.div
                        initial={{ y: -10 }}
                        animate={{ y: 0 }}
                        exit={{ y: -10 }}
                        className="mt-4 pt-4 border-t border-[#A78BFA]/20"
                      >
                        <p className="text-sm text-[#5B5675] leading-relaxed">
                          {f.extra}
                        </p>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* TOGGLE BUTTON */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenFeature(openFeature === i ? null : i);
                  }}
                  className="learn-more-btn mt-5 flex items-center text-[#7C3AED] font-semibold text-sm transition-all duration-300 hover:gap-3"
                >
                  <span>
                    {openFeature === i ? "Hide details" : "Learn more"}
                  </span>
                  <motion.span
                    className="arrow"
                    animate={{ rotate: openFeature === i ? 90 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {openFeature === i ? "×" : "→"}
                  </motion.span>
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <section className="relative my-24 overflow-hidden bg-gradient-to-br from-[#F6F1FF] via-white to-[#F2ECFF]">
        <div className="max-w-7xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-center max-w-xl mx-auto"
          >
            <div className="inline-block px-4 py-1 rounded-full border border-[#D8D0F2] text-sm text-[#6B5CA5]">
              Testimonials
            </div>

            <h2 className="mt-6 text-3xl sm:text-4xl font-light text-[#3F3A56]">
              What our users say
            </h2>

            <p className="mt-4 text-[#6D668E]">
              Calm experiences from real people using our platform.
            </p>
          </motion.div>

          <div className="mt-16 flex justify-center gap-6 max-h-[740px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)]">
            <TestimonialsColumn testimonials={firstColumn} duration={16} />
            <TestimonialsColumn
              testimonials={secondColumn}
              duration={20}
              className="hidden md:block"
            />
            <TestimonialsColumn
              testimonials={thirdColumn}
              duration={18}
              className="hidden lg:block"
            />
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-24 relative overflow-hidden bg-gradient-to-br from-[#F6F5FF] via-[#EEE9FF] to-[#F6F5FF] text-center">
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.4, 0.3] }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute top-1/2 left-1/4 w-96 h-96 bg-[#A78BFA] rounded-full blur-3xl"
          />
          <motion.div
            animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 10, repeat: Infinity, delay: 2 }}
            className="absolute top-1/2 right-1/4 w-96 h-96 bg-[#C4B5FD] rounded-full blur-3xl"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative z-10 max-w-3xl mx-auto px-6"
        >
          <h3
            className="text-5xl font-black mb-6 text-[#1F2937]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Ready to Go <span className="text-[#7C3AED]">Digital?</span>
          </h3>

          <p className="text-lg text-[#6B7280] mb-10">
            Start managing your PG the smart way. Simple, calm, and built for
            real people.
          </p>

          <div className="flex justify-center gap-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-10 py-5 rounded-xl font-bold text-lg text-white bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#7C3AED]/30"
            >
              Get Started 🚀
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-10 py-5 rounded-xl font-bold text-lg border-2 border-[#A78BFA] text-[#7C3AED] bg-white/60 backdrop-blur transition-all duration-300 hover:bg-[#EEE9FF] hover:-translate-y-2"
            >
              Contact Us
            </motion.button>
          </div>

          <p className="mt-6 text-sm text-[#6B7280]">
            No credit card required • Free trial available
          </p>
        </motion.div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-slate-950 border-t border-[#7C3AED]/10 text-gray-400 py-8">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center">
          <div className="text-center md:text-left mb-4 md:mb-0">
            <h4
              className="text-2xl font-bold gradient-text mb-2"
              style={{ fontFamily: "'Great Vibes', cursive" }}
            >
              Hostelix
            </h4>
            <p className="text-sm">© 2026 Hostelix. All rights reserved.</p>
          </div>

          <div className="flex gap-6 text-sm">
            <Link
              to="/privacy"
              className="hover:text-[#A78BFA] transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="hover:text-[#A78BFA] transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              to="/contact"
              className="hover:text-[#A78BFA] transition-colors"
            >
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
