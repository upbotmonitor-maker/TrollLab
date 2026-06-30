import { Shield, Sparkles, AlertTriangle, MessageCircle, HeartCrack, Smile } from "lucide-react";

export default function CommunityRules() {
  const rules = [
    {
      id: 1,
      icon: <Smile className="w-5 h-5 text-neon-cyan" />,
      title: "Yasa 1: Espri ve Olgunluk Esastır",
      desc: "Burası bir eğlence laboratuvarıdır. Paylaşılan gönderilere geyik ve şakayla yaklaşın, alınganlığı kapıda bırakın. Kahkaha atmak zorunlu olmasa da şiddetle önerilir!"
    },
    {
      id: 2,
      icon: <MessageCircle className="w-5 h-5 text-neon-blue" />,
      title: "Yasa 2: Rwar AI'a Laf Atarken İki Kez Düşünün",
      desc: "Rwar AI, labımızın evcil ama hafif asabi dinozorudur 🦖. Gönderilerinizi acımasızca trollerken esprisini esirgemez. Onunla iddialaşmayın, zira klavyeyi yutabilir!"
    },
    {
      id: 3,
      icon: <HeartCrack className="w-5 h-5 text-neon-red" />,
      title: "Yasa 3: Hakaret, Zorbalık ve Nefret Kesinlikle Yasaktır",
      desc: "Trolleme sanatı zekice ve eğlenceli olmalıdır. Kişilere doğrudan hakaret eden, ırkçı, cinsiyetçi, siyasi nefret söylemi içeren paylaşımlar labdan süresiz olarak diskalifiye edilir."
    },
    {
      id: 4,
      icon: <AlertTriangle className="w-5 h-5 text-yellow-500" />,
      title: "Yasa 4: Telif ve Spam Sınırları",
      desc: "Aynı espriyi veya şablonu arka arkaya 100 kere paylaşarak Rwar AI'ın devrelerini yakmayın. Spam paylaşımlar dinozor besini olarak kullanılır."
    }
  ];

  return (
    <div className="bg-dark-card border border-dark-border/80 rounded-2xl p-6 shadow-md max-w-3xl mx-auto">
      {/* Glow lines */}
      <div className="flex items-center gap-3 border-b border-dark-border/40 pb-4 mb-6">
        <div className="w-10 h-10 rounded-xl bg-neon-cyan/10 flex items-center justify-center border border-neon-cyan/30 shadow-neon-cyan">
          <Shield className="w-5 h-5 text-neon-cyan" />
        </div>
        <div>
          <h3 className="font-display font-bold text-xl text-text-primary tracking-wide">
            Troll Lab Yasaları 📜🦖
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Eğlencenin kaosa dönüşmesini engelleyen kutsal parşömen
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className="flex gap-4 p-4 rounded-xl bg-dark-bg/60 border border-dark-border/40 hover:border-dark-border transition duration-200"
          >
            <div className="shrink-0 mt-0.5">
              {rule.icon}
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-text-primary mb-1">
                {rule.title}
              </h4>
              <p className="text-xs text-text-secondary leading-relaxed">
                {rule.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Lab Warning / Disclaimer */}
      <div className="mt-8 p-4 bg-neon-red/5 border border-neon-red/10 rounded-xl flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-neon-red shrink-0 mt-0.5 animate-pulse" />
        <div>
          <h5 className="text-xs font-bold text-text-primary uppercase tracking-wide">
            Eğlence Amaçlı Kamu Spotu:
          </h5>
          <p className="text-[11px] text-text-secondary leading-relaxed mt-1">
            Troll Lab, tamamen stres atmak, gülmek ve eğlenmek amacıyla geliştirilmiş kurgusal bir topluluk platformudur. Sitedeki yapay zeka yorumları Gemini tarafından otomatik üretilir ve tamamen şaka mahiyetindedir. Lütfen gerçek hayatla karıştırıp Rwar AI ile küsmeyiniz!
          </p>
        </div>
      </div>
    </div>
  );
}
