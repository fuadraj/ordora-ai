import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  FileSpreadsheet,
  Factory,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export function LandingPage() {
  const navigate = useNavigate();

  const handleOpenDashboard = () => {
    navigate("/dashboard");
  };

  const handleExploreFeatures = () => {
    const featuresSection = document.getElementById("features");
    featuresSection?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#080D18] text-white">
      {/* Navbar */}
      <nav className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <BrainCircuit size={23} />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              ORDORA
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm text-gray-400">
            <a href="#features" className="hover:text-white">
              Features
            </a>
            <a href="#workflow" className="hover:text-white">
              How it works
            </a>
            <a href="#about" className="hover:text-white">
              About
            </a>
          </div>

          <button
            type="button"
            onClick={handleOpenDashboard}
            className="bg-blue-600 hover:bg-blue-500 px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2"
          >
            Get Started <ArrowRight size={16} />
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-24 pb-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 border border-blue-500/30 bg-blue-500/10 text-blue-400 px-4 py-2 rounded-full text-sm mb-8">
              <Zap size={15} />
              AI-Powered Garment Business Intelligence
            </div>

            <h1 className="text-5xl md:text-6xl font-bold leading-tight tracking-tight">
              Make Smarter
              <span className="block text-blue-400">Order Decisions.</span>
              Maximize Profit.
            </h1>

            <p className="text-gray-400 text-lg leading-8 mt-7 max-w-xl">
              Stop guessing. Start knowing. ORDORA helps garment
              manufacturers evaluate order feasibility, analyze production
              capacity and predict profitability before accepting an order.
            </p>

            <div className="flex flex-wrap gap-4 mt-9">
              <button
                type="button"
                onClick={handleOpenDashboard}
                className="bg-blue-600 hover:bg-blue-500 px-7 py-4 rounded-xl font-semibold flex items-center gap-3"
              >
                Analyze Your Order <ArrowRight size={18} />
              </button>

              <button
                type="button"
                onClick={handleExploreFeatures}
                className="border border-white/15 hover:bg-white/5 px-7 py-4 rounded-xl font-semibold"
              >
                Explore Features
              </button>
            </div>

            <div className="flex flex-wrap gap-6 mt-10 text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="text-green-400" size={17} />
                Data-driven decisions
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="text-green-400" size={17} />
                Profit optimization
              </span>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="rounded-2xl border border-white/10 bg-[#101827] p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <div>
                <p className="text-gray-400 text-sm">Order Analysis</p>
                <h3 className="text-xl font-bold mt-1">Production Overview</h3>
              </div>
              <span className="text-xs text-green-400 bg-green-400/10 px-3 py-2 rounded-lg">
                ● Analysis Complete
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="bg-[#192438] p-4 sm:p-5 rounded-xl">
                <TrendingUp className="text-blue-400 mb-3 sm:mb-4" />
                <p className="text-gray-400 text-xs sm:text-sm">Estimated Profit</p>
                <h3 className="text-2xl sm:text-3xl font-bold mt-2">$12,450</h3>
                <p className="text-green-400 text-xs mt-2">+18.5% margin</p>
              </div>

              <div className="bg-[#192438] p-4 sm:p-5 rounded-xl">
                <Factory className="text-purple-400 mb-3 sm:mb-4" />
                <p className="text-gray-400 text-xs sm:text-sm">Capacity Usage</p>
                <h3 className="text-2xl sm:text-3xl font-bold mt-2">78%</h3>
                <p className="text-blue-400 text-xs mt-2">Available capacity</p>
              </div>
            </div>

            <div className="mt-5 bg-[#192438] p-5 rounded-xl">
              <div className="flex justify-between mb-4">
                <span className="font-semibold">Order Feasibility</span>
                <span className="text-green-400 text-sm">Recommended</span>
              </div>

              <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full w-[82%] bg-gradient-to-r from-blue-500 to-green-400 rounded-full" />
              </div>

              <div className="flex justify-between text-xs text-gray-400 mt-3">
                <span>Risk assessment</span>
                <span>82 / 100</span>
              </div>
            </div>

            <div className="mt-5 p-4 rounded-xl border border-green-500/20 bg-green-500/5 flex gap-3">
              <ShieldCheck className="text-green-400 shrink-0" />
              <div>
                <p className="font-semibold text-sm">AI Recommendation</p>
                <p className="text-xs text-gray-400 mt-1">
                  This order appears feasible based on the available production
                  and cost estimates.
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Illustrative demo data
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-t border-white/10 bg-[#0B1220] py-20"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="text-blue-400 font-semibold text-sm">OUR SOLUTION</p>
            <h2 className="text-4xl font-bold mt-3">
              Everything Before You Commit
            </h2>
            <p className="text-gray-400 mt-4">
              Make every garment order a smarter business decision.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: FileSpreadsheet,
                title: "Smart Order Analysis",
                desc: "Extract and evaluate order details from Excel, PDF or manual input.",
              },
              {
                icon: BarChart3,
                title: "Profitability Insights",
                desc: "Understand production costs, estimated revenue and profit margins.",
              },
              {
                icon: BrainCircuit,
                title: "AI Decision Support",
                desc: "Get actionable ACCEPT, NEGOTIATE or REJECT recommendations.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-7 rounded-2xl border border-white/10 bg-[#111C2D] hover:border-blue-500/50 transition"
              >
                <item.icon className="text-blue-400" size={32} />
                <h3 className="text-xl font-bold mt-6">{item.title}</h3>
                <p className="text-gray-400 leading-7 mt-3">{item.desc}</p>
                <button
                  type="button"
                  onClick={handleOpenDashboard}
                  className="flex items-center gap-2 text-blue-400 text-sm mt-6 hover:text-blue-300"
                >
                  Learn more <ChevronRight size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center">
          <p className="text-blue-400 font-semibold text-sm">SIMPLE PROCESS</p>
          <h2 className="text-4xl font-bold mt-3">How ORDORA Works</h2>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mt-14">
          {[
            ["01", "Upload Order", "Upload your buyer order details."],
            ["02", "Analyze Data", "Evaluate costs and production capacity."],
            [
              "03",
              "Get Insights",
              "Review profitability and potential risks.",
            ],
            [
              "04",
              "Make Decisions",
              "Accept, negotiate or reject confidently.",
            ],
          ].map(([number, title, desc]) => (
            <div key={number} className="border-t-2 border-blue-500 pt-6">
              <span className="text-blue-400 text-3xl font-bold">{number}</span>
              <h3 className="font-bold text-xl mt-5">{title}</h3>
              <p className="text-gray-400 mt-3 leading-7">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="about" className="px-6 pb-20">
        <div className="max-w-7xl mx-auto bg-gradient-to-r from-blue-900/50 to-indigo-900/40 border border-blue-500/20 rounded-3xl p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold">
            Make Every Order Count.
          </h2>
          <p className="text-gray-400 mt-4">
            Turn complex garment order decisions into clear business insights.
          </p>
          <button
            type="button"
            onClick={handleOpenDashboard}
            className="mt-8 bg-blue-600 hover:bg-blue-500 px-7 py-4 rounded-xl font-semibold inline-flex items-center gap-2"
          >
            Start Exploring <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-between gap-4 text-sm text-gray-500">
          <p>© 2026 ORDORA. All rights reserved.</p>
          <p>Smarter Decisions. Better Profits.</p>
        </div>
      </footer>
    </div>
  );
}
