// CAMINHO: frontend/src/pages/Home.tsx
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MicrophoneIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';

// Importação do logo (opcional)
import logoGif from '../assets/logona.png';
import bannerGif from '../assets/banner.gif';


const Home: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [prompt, setPrompt] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const navigate = useNavigate();

  // ---------- TOAST ----------
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  };

  // ---------- VOZ (Web Speech API) ----------
  const startVoiceRecognition = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showToast('⚠️ O seu navegador não suporta reconhecimento de voz.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-MZ'; // Português de Moçambique
    recognition.continuous = false;
    recognition.interimResults = true;

    setIsListening(true);

    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setPrompt(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Erro de voz:', event.error);
      showToast(`❌ Erro: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // ---------- SUBMETER PROMPT ----------
  const handleLaunch = () => {
    if (!prompt.trim()) {
      showToast('Por favor, escreve ou dita um comando primeiro.');
      return;
    }
    showToast(`🚀 A iniciar: "${prompt.substring(0, 40)}..."`);
    // Redirecionar para o dashboard (ou para onde quiseres)
    setTimeout(() => navigate('/dashboard'), 800);
  };

  // ---------- CANVAS NEURAL (brain animado) ----------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationId: number;

    const particles: any[] = [];
    const particleCount = 180;
    const mouse = { x: null as number | null, y: null as number | null, radius: 180 };

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const onMouseOut = () => {
      mouse.x = null;
      mouse.y = null;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseout', onMouseOut);
    resize();

    // Função que define a silhueta do cérebro
    const isInsideBrain = (nx: number, ny: number): boolean => {
      const x = nx * 1.4;
      const y = ny * 1.4;
      const cerebrum = Math.pow(x - 0.1, 2) / 0.45 + Math.pow(y + 0.05, 2) / 0.32;
      const frontal = Math.pow(x - 0.45, 2) / 0.15 + Math.pow(y - 0.0, 2) / 0.18;
      const cerebellum = Math.pow(x + 0.35, 2) / 0.12 + Math.pow(y - 0.35, 2) / 0.1;
      const topIndentation = x > -0.1 && x < 0.3 && y < -0.25 && y > -0.45;
      return (cerebrum <= 1.0 || frontal <= 1.0 || cerebellum <= 1.0) && !topIndentation;
    };

    class BrainNode {
      x!: number;
      y!: number;
      baseX!: number;
      baseY!: number;
      vx!: number;
      vy!: number;
      radius!: number;
      color!: string;

      constructor() {
        this.reset();
      }

      reset() {
        let placed = false;
        let attempts = 0;
        while (!placed && attempts < 100) {
          attempts++;
          const bx = width * 0.68 + (Math.random() - 0.5) * (width * 0.45);
          const by = height * 0.5 + (Math.random() - 0.5) * (height * 0.55);
          const nx = (bx - width * 0.68) / (width * 0.25);
          const ny = (by - height * 0.5) / (height * 0.28);
          if (isInsideBrain(nx, ny)) {
            this.x = bx;
            this.y = by;
            this.baseX = bx;
            this.baseY = by;
            placed = true;
          }
        }
        if (!placed) {
          this.x = width * 0.68 + (Math.random() - 0.5) * 300;
          this.y = height * 0.5 + (Math.random() - 0.5) * 300;
          this.baseX = this.x;
          this.baseY = this.y;
        }
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.radius = Math.random() * 2.2 + 1;
        const rand = Math.random();
        if (rand > 0.6) this.color = '#06b6d4';
        else if (rand > 0.25) this.color = '#a855f7';
        else this.color = '#3b82f6';
      }

      update() {
        this.baseX += this.vx;
        this.baseY += this.vy;
        const dxCenter = this.baseX - width * 0.68;
        const dyCenter = this.baseY - height * 0.5;
        if (Math.hypot(dxCenter, dyCenter) > width * 0.25) {
          this.vx *= -1;
          this.vy *= -1;
        }
        let targetX = this.baseX;
        let targetY = this.baseY;
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.baseX;
          const dy = mouse.y - this.baseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const force = 1 - dist / mouse.radius;
            targetX += (dx / dist) * force * 35;
            targetY += (dy / dist) * force * 35;
          }
        }
        this.x += (targetX - this.x) * 0.08;
        this.y += (targetY - this.y) * 0.08;
      }

      draw() {
        ctx!.beginPath();
        ctx!.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx!.fillStyle = this.color;
        ctx!.shadowBlur = 12;
        ctx!.shadowColor = this.color;
        ctx!.fill();
        ctx!.shadowBlur = 0;
      }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push(new BrainNode());
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 105) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            const alpha = (1 - dist / 105) * 0.35;
            ctx.strokeStyle = `rgba(168, 85, 247, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
        if (mouse.x !== null && mouse.y !== null) {
          const mdx = particles[i].x - mouse.x;
          const mdy = particles[i].y - mouse.y;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < 140) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            const malpha = (1 - mdist / 140) * 0.45;
            ctx.strokeStyle = `rgba(6, 182, 212, ${malpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseout', onMouseOut);
    };
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#040711] text-slate-100">
      {/* Canvas Neural (fundo) */}
      <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none" />

      {/* Conteúdo */}
      <div className="relative z-10 flex flex-col justify-between h-full px-[5vw] py-[3vh]">



        {/* MAIN */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-8">
          <div className="lg:col-span-7 text-left space-y-4">
            <img
              src={bannerGif}
              alt="Mudondice"
              className="w-full max-w-xl h-auto object-contain"
              
            />
            {/* SEARCH + VOZ */}
            <div className="w-full flex justify-center pb-4">
              <div
                className="rounded-full p-2 flex items-center w-full max-w-2xl"
                style={{
                  background: 'rgba(6, 10, 20, 0.75)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(120, 140, 190, 0.22)',
                  boxShadow: '0 20px 50px rgba(0,0,0,0.7), inset 0 0 20px rgba(59, 130, 246, 0.08)',
                }}
              >
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleLaunch()}
                  placeholder="O que vamos fazer hoje?"
                  className="w-full bg-transparent text-slate-200 placeholder-slate-500 text-xs sm:text-sm px-5 focus:outline-none"
                />
                <div className="flex items-center space-x-2 pr-1">
                  <button
                    onClick={startVoiceRecognition}
                    className={`p-2.5 transition-colors ${isListening ? 'text-cyan-400 animate-pulse' : 'text-slate-400 hover:text-cyan-400'}`}
                    title="Falar por voz"
                  >
                    <MicrophoneIcon className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleLaunch}
                    className="px-6 py-2.5 rounded-full text-xs font-medium text-white tracking-wide flex items-center space-x-2 shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 50%, #3b82f6 100%)',
                      boxShadow: '0 0 25px rgba(124, 58, 237, 0.5)',
                    }}
                  >
                    <span>Gerar</span>
                    <PaperAirplaneIcon className="w-4 h-4 rotate-45" />
                  </button>
                </div>
              </div>
            </div>
            <h2 className="serif-title text-3xl sm:text-4xl lg:text-5xl text-slate-200 font-normal leading-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              Aprende mais.<br />Cresce mais rápido.
            </h2>

            <p className="text-sm sm:text-base text-slate-400 font-light max-w-lg pt-1 leading-relaxed">
              A plataforma educativa que usa Inteligência Artificial para gerar aulas, resumos, prever ou simular exames, testes ...<br />
              Simples. Poderoso. Intuitivo.
            </p>
            <div className="pt-2">
              <a href="/about" className="text-xs sm:text-sm text-slate-300 underline underline-offset-8 decoration-slate-500 hover:text-cyan-400 hover:decoration-cyan-400 transition-all font-medium">
                Saber mais
              </a>
            </div>
          </div>
          <div className="lg:col-span-5">{/* espaço reservado ao cérebro neural */}</div>
        </main>


      </div>

      {/* Toast */}
      <div
        className={`fixed bottom-8 right-8 px-5 py-3 rounded-xl text-white text-sm z-50 transition-all duration-300 ${toastVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
          }`}
        style={{
          background: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(6, 182, 212, 0.4)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
        }}
      >
        {toastMessage}
      </div>
    </div>
  );
};

export default Home;