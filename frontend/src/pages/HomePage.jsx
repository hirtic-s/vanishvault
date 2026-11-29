import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();

  const handleUploadClick = () => {
    navigate('/upload');
  };

  return (
    <>
      {/* TopNavBar */}
      <nav className="fixed top-0 w-full z-50 bg-[#0b0e15]/80 backdrop-blur-xl border-b border-white/10">
        <div className="flex justify-between items-center max-w-7xl mx-auto px-6 h-20">
          <div className="text-2xl font-bold tracking-tighter text-[#4cd7f6] flex items-center gap-2 font-headline">
            <span className="material-symbols-outlined text-3xl" data-icon="shield">shield</span>
            VanishVault
          </div>
          <div className="hidden md:flex items-center gap-8 font-label text-sm tracking-wide">
            <a className="text-[#4cd7f6] font-semibold border-b-2 border-[#4cd7f6] pb-1" href="#home">Home</a>
            <a className="text-slate-400 hover:text-[#4cd7f6] transition-colors" href="#features">Features</a>
            <a className="text-slate-400 hover:text-[#4cd7f6] transition-colors" href="#pricing">Pricing</a>
            <a className="text-slate-400 hover:text-[#4cd7f6] transition-colors" href="#api">API</a>
            <a className="text-slate-400 hover:text-[#4cd7f6] transition-colors" href="#contact">Contact</a>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={handleUploadClick}
              className="bg-white text-on-primary-container px-6 py-2.5 rounded-full font-semibold hover:shadow-[0_0_20px_rgba(76,215,246,0.3)] transition-all active:scale-95 duration-200">
              Upload File
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-32">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 py-12 md:py-24 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] hero-glow pointer-events-none"></div>
          <div className="grid md:grid-cols-2 gap-16 items-center relative z-10">
            {/* Hero Content */}
            <div className="flex flex-col items-start gap-8">
              <div className="flex items-center gap-4 group">
                <span className="bg-primary-container/20 text-primary px-4 py-1 rounded-full text-xs font-label uppercase tracking-widest border border-primary/20">
                  End-to-End Encrypted
                </span>
                <div className="h-[1px] w-24 bg-gradient-to-r from-primary/50 to-transparent"></div>
              </div>
              <h1 className="text-5xl md:text-7xl font-headline font-extrabold tracking-tight leading-[1.1] text-white">
                Enhance your data privacy with <span className="text-primary">VanishVault</span>
              </h1>
              <p className="text-on-surface-variant text-lg md:text-xl max-w-xl leading-relaxed">
                Streamline your secure file sharing with our intuitive platform. AES-256 encryption, ephemeral links, and burn-after-read capabilities designed to protect your most sensitive documents.
              </p>
              <button 
                onClick={handleUploadClick}
                className="bg-white text-on-primary-container px-8 py-4 rounded-full text-lg font-bold hover:shadow-[0_0_30px_rgba(76,215,246,0.4)] transition-all active:scale-95">
                Get started
              </button>
            </div>
            {/* Hero Visual */}
            <div className="relative group">
              <div className="glass-panel border-ghost rounded-lg p-6 relative z-20 shadow-2xl transform hover:-rotate-1 transition-transform duration-500">
                {/* Dashboard Mockup Internal */}
                <div className="flex items-center justify-between mb-8">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-error/40"></div>
                    <div className="w-3 h-3 rounded-full bg-tertiary/40"></div>
                    <div className="w-3 h-3 rounded-full bg-primary/40"></div>
                  </div>
                  <div className="text-[10px] font-label text-on-surface-variant tracking-widest uppercase">Vault Status: Locked</div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-surface-container-high rounded-md border-ghost">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-primary" data-icon="description">description</span>
                      <div>
                        <div className="text-sm font-medium">q3_financial_report.pdf</div>
                        <div className="text-[10px] font-label text-on-surface-variant">12.4 MB &bull; AES-256</div>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-primary text-sm" data-icon="check_circle" data-weight="fill">check_circle</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-surface-container-high/50 rounded-md border-ghost">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-tertiary" data-icon="key">key</span>
                      <div>
                        <div className="text-sm font-medium">system_credentials.txt</div>
                        <div className="text-[10px] font-label text-on-surface-variant">4 KB &bull; Expiring in 2m</div>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-tertiary text-sm" data-icon="timer">timer</span>
                  </div>
                  {/* Progress Bar */}
                  <div className="pt-4">
                    <div className="flex justify-between text-[10px] font-label mb-2 text-primary">
                      <span>ENCRYPTING UPLOAD...</span>
                      <span>84%</span>
                    </div>
                    <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-primary to-primary-container w-[84%] shadow-[0_0_10px_#4cd7f6]"></div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Decorative back layer */}
              <div className="absolute -inset-4 bg-primary/10 blur-2xl rounded-lg -z-10 group-hover:bg-primary/20 transition-all duration-700"></div>
            </div>
          </div>
        </section>

        {/* Social Proof */}
        <section className="max-w-7xl mx-auto px-6 py-20 text-center">
          <span className="bg-surface-container-high text-on-surface-variant px-4 py-1 rounded-full text-[10px] font-label uppercase tracking-widest border border-white/5 inline-block mb-12">
            Trusted by secure enterprises
          </span>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="glass-panel border-ghost rounded-full py-4 px-8 flex items-center justify-center grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all cursor-crosshair">
              <span className="font-headline font-bold text-xl tracking-tighter">CYBER<span className="text-primary">CORE</span></span>
            </div>
            <div className="glass-panel border-ghost rounded-full py-4 px-8 flex items-center justify-center grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all cursor-crosshair">
              <span className="font-headline font-bold text-xl tracking-tighter">NEXUS<span className="text-secondary">DEFENSE</span></span>
            </div>
            <div className="glass-panel border-ghost rounded-full py-4 px-8 flex items-center justify-center grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all cursor-crosshair">
              <span className="font-headline font-bold text-xl tracking-tighter">IRON<span className="text-tertiary">VAULT</span></span>
            </div>
            <div className="glass-panel border-ghost rounded-full py-4 px-8 flex items-center justify-center grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all cursor-crosshair">
              <span className="font-headline font-bold text-xl tracking-tighter">ETHER<span className="text-primary-container">FLOW</span></span>
            </div>
          </div>
        </section>

        {/* Workflow / Features */}
        <section className="max-w-7xl mx-auto px-6 py-32">
          <div className="flex flex-col items-center text-center gap-4 mb-20">
            <span className="bg-primary/10 text-primary px-4 py-1 rounded-full text-xs font-label uppercase tracking-widest border border-primary/20">
              Our workflow
            </span>
            <h2 className="text-4xl md:text-5xl font-headline font-extrabold text-white">How our platform secures your files</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Card 1 */}
            <div className="bg-surface-container-low rounded-lg p-8 border-ghost relative overflow-hidden group hover:bg-surface-container-high transition-colors">
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full group-hover:bg-primary/15 transition-all"></div>
              <div className="flex items-start justify-between mb-12">
                <div>
                  <h3 className="text-2xl font-headline font-bold mb-2">Upload &amp; Encrypt</h3>
                  <p className="text-on-surface-variant max-w-xs">Military-grade AES-256 encryption applied instantly at the edge.</p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary" data-icon="cloud_upload">cloud_upload</span>
                </div>
              </div>
              <div className="bg-surface-container-lowest rounded-md border-ghost p-6 space-y-6">
                <div className="border-2 border-dashed border-outline-variant rounded-md p-8 flex flex-col items-center gap-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-3xl opacity-50" data-icon="file_upload">file_upload</span>
                  <span className="text-sm font-label">Drop files to secure</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-label uppercase">
                    <span>Security Strength</span>
                    <span className="text-primary">Maximum</span>
                  </div>
                  <div className="flex gap-1 h-1.5">
                    <div className="flex-1 bg-primary rounded-full"></div>
                    <div className="flex-1 bg-primary rounded-full"></div>
                    <div className="flex-1 bg-primary rounded-full"></div>
                    <div className="flex-1 bg-primary rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
            {/* Card 2 */}
            <div className="bg-surface-container-low rounded-lg p-8 border-ghost relative overflow-hidden group hover:bg-surface-container-high transition-colors">
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-secondary/5 blur-3xl rounded-full group-hover:bg-secondary/15 transition-all"></div>
              <div className="flex items-start justify-between mb-12">
                <div>
                  <h3 className="text-2xl font-headline font-bold mb-2">Set Expiry &amp; Limits</h3>
                  <p className="text-on-surface-variant max-w-xs">Complete control over data lifespan and access frequency.</p>
                </div>
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-secondary" data-icon="shredder">shuffle</span>
                </div>
              </div>
              <div className="bg-surface-container-lowest rounded-md border-ghost p-6 space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-label text-on-surface-variant uppercase tracking-wider">Link Expiration</label>
                    <div className="bg-surface-container-high border-b border-outline-variant p-3 flex justify-between items-center text-sm">
                      <span>Expires in 5 mins</span>
                      <span className="material-symbols-outlined text-xs" data-icon="expand_more">expand_more</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-surface-container-high/30 rounded-md">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-error" data-icon="local_fire_department">local_fire_department</span>
                      <span className="text-sm">Burn after read</span>
                    </div>
                    <div className="w-10 h-5 bg-primary/20 rounded-full relative p-1 cursor-pointer">
                      <div className="w-3 h-3 bg-primary rounded-full ml-auto"></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-surface-container-high/30 rounded-md">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-primary" data-icon="pin">pin</span>
                      <span className="text-sm">Access Pin</span>
                    </div>
                    <span className="text-xs font-label text-on-surface-variant">REQUIRED</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="max-w-7xl mx-auto px-6 py-24">
          <div className="bg-primary rounded-lg p-12 md:p-24 relative overflow-hidden flex flex-col items-center text-center gap-8">
            <div className="absolute inset-0 bg-[#000]/20 mix-blend-overlay"></div>
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/20 blur-[100px] rounded-full"></div>
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-white/10 blur-[100px] rounded-full"></div>
            <h2 className="text-4xl md:text-6xl font-headline font-extrabold text-on-primary-container relative z-10">Ready to secure your data?</h2>
            <p className="text-on-primary-container/80 text-xl max-w-2xl relative z-10 font-medium">Join 50,000+ professionals who trust VanishVault for their most critical internal file transfers.</p>
            <div className="flex flex-col sm:flex-row gap-4 relative z-10">
              <button 
                onClick={handleUploadClick}
                className="bg-on-primary-container text-white px-10 py-5 rounded-full font-bold text-lg hover:shadow-xl transition-all">Start sharing for free</button>
              <button className="border border-on-primary-container/20 text-on-primary-container px-10 py-5 rounded-full font-bold text-lg hover:bg-white/10 transition-all">Contact Sales</button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-12 border-t border-white/10 bg-[#0b0e15]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col gap-4 items-center md:items-start">
            <div className="text-xl font-bold text-[#4cd7f6] font-headline">VanishVault</div>
            <p className="text-slate-500 text-sm max-w-[240px] text-center md:text-left">&copy; 2024 VanishVault. Secured by Ethereal Framework.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-8 font-label text-xs tracking-widest uppercase">
            <a className="text-slate-500 hover:text-[#4cd7f6] transition-colors opacity-80 hover:opacity-100" href="#privacy">Privacy Policy</a>
            <a className="text-slate-500 hover:text-[#4cd7f6] transition-colors opacity-80 hover:opacity-100" href="#terms">Terms of Service</a>
            <a className="text-slate-500 hover:text-[#4cd7f6] transition-colors opacity-80 hover:opacity-100" href="#security">Security Audit</a>
            <a className="text-slate-500 hover:text-[#4cd7f6] transition-colors opacity-80 hover:opacity-100" href="#status">Status</a>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center border border-white/5 cursor-pointer hover:bg-primary/20 transition-all">
              <span className="material-symbols-outlined text-sm" data-icon="public">public</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center border border-white/5 cursor-pointer hover:bg-primary/20 transition-all">
              <span className="material-symbols-outlined text-sm" data-icon="shield_with_heart">shield_with_heart</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
