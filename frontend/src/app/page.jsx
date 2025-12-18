'use client';

import { useRouter } from 'next/navigation';
import { FileText, Briefcase, BarChart3, Upload, Sparkles, Zap, Target, Brain } from 'lucide-react';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial } from '@react-three/drei';

// 3D Animated Sphere Component
function AnimatedSphere() {
  return (
    <Sphere visible args={[1, 100, 200]} scale={2}>
      <MeshDistortMaterial
        color="#3b82f6"
        attach="material"
        distort={0.5}
        speed={2}
        roughness={0.2}
      />
    </Sphere>
  );
}

export default function Home() {
  const router = useRouter();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100
      }
    }
  };

  const floatingVariants = {
    initial: { y: 0 },
    animate: {
      y: [-10, 10, -10],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: 'easeInOut'
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="stars"></div>
        <div className="stars2"></div>
        <div className="stars3"></div>
      </div>

      <div className="container mx-auto px-4 py-16 relative z-10">
        {/* Hero Section with 3D Element */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 relative"
        >
          {/* 3D Background Element */}
          <div className="absolute top-0 right-0 w-96 h-96 opacity-30 -z-10">
            <Canvas>
              <ambientLight intensity={0.5} />
              <directionalLight position={[10, 10, 5]} />
              <AnimatedSphere />
              <OrbitControls enableZoom={false} autoRotate />
            </Canvas>
          </div>

          <motion.div
            variants={floatingVariants}
            initial="initial"
            animate="animate"
            className="inline-block mb-6"
          >
            <div className="relative">
              <Sparkles className="w-16 h-16 text-blue-400 mx-auto" />
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "linear"
                }}
                className="absolute inset-0"
              >
                <Zap className="w-16 h-16 text-yellow-400 opacity-50" />
              </motion.div>
            </div>
          </motion.div>

          <motion.h1
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-4"
          >
            Intelligent Resume Screening
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-xl text-blue-200 mb-8 max-w-2xl mx-auto"
          >
            AI-powered recruitment platform using{' '}
            <span className="text-yellow-300 font-semibold">Data Science</span> and{' '}
            <span className="text-pink-300 font-semibold">Google Gemini LLM</span>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="flex justify-center gap-4 flex-wrap"
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 0 25px rgba(59, 130, 246, 0.5)' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/dashboard')}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold shadow-lg hover:shadow-blue-500/50 transition-all duration-300 flex items-center gap-2"
            >
              <Target className="w-5 h-5" />
              Go to Dashboard
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 0 25px rgba(147, 51, 234, 0.5)' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/resumes')}
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-purple-500/50 transition-all duration-300 flex items-center gap-2"
            >
              <Upload className="w-5 h-5" />
              Upload Resume
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Features Grid with Animations */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16"
        >
          <FeatureCard
            icon={<Upload className="w-8 h-8" />}
            title="Smart Upload"
            description="Upload resumes in PDF, DOCX, or TXT formats with automatic parsing"
            onClick={() => router.push('/resumes')}
            gradient="from-blue-500 to-cyan-500"
            delay={0}
          />
          <FeatureCard
            icon={<Brain className="w-8 h-8" />}
            title="AI Analysis"
            description="Gemini LLM extracts skills, experience, and qualifications automatically"
            onClick={() => router.push('/resumes')}
            gradient="from-purple-500 to-pink-500"
            delay={0.1}
          />
          <FeatureCard
            icon={<Briefcase className="w-8 h-8" />}
            title="Job Matching"
            description="Intelligent matching of candidates to job requirements with detailed scoring"
            onClick={() => router.push('/jobs')}
            gradient="from-green-500 to-emerald-500"
            delay={0.2}
          />
          <FeatureCard
            icon={<BarChart3 className="w-8 h-8" />}
            title="Analytics"
            description="Comprehensive analytics and insights on your recruitment pipeline"
            onClick={() => router.push('/analytics')}
            gradient="from-orange-500 to-red-500"
            delay={0.3}
          />
        </motion.div>

        {/* Key Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 mb-16 border border-white/20"
        >
          <h2 className="text-4xl font-bold text-white mb-8 text-center">
            ✨ Key Features
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <KeyFeature
              emoji="🤖"
              title="AI-Powered Screening"
              description="Leverage Google Gemini's advanced language understanding to deeply analyze resumes and match candidates to job requirements with high accuracy."
            />
            <KeyFeature
              emoji="📊"
              title="Comprehensive Scoring"
              description="Multi-dimensional scoring system evaluating skills, experience, education, and other criteria with customizable weights."
            />
            <KeyFeature
              emoji="⚡"
              title="Batch Processing"
              description="Screen multiple resumes against a job posting simultaneously, saving hours of manual review time."
            />
            <KeyFeature
              emoji="🎯"
              title="Skill Extraction"
              description="Automatically identify and categorize technical and soft skills from unstructured resume text."
            />
            <KeyFeature
              emoji="📈"
              title="Real-time Analytics"
              description="Track screening metrics, candidate pipelines, and hiring trends with interactive dashboards."
            />
            <KeyFeature
              emoji="🔍"
              title="Bias Reduction"
              description="Objective, criteria-based screening helps reduce unconscious bias in the hiring process."
            />
          </div>
        </motion.div>

        {/* Tech Stack with Floating Animation */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h3 className="text-3xl font-bold text-white mb-6">
            Built with Modern Technologies
          </h3>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <TechBadge delay={0}>Next.js 14</TechBadge>
            <TechBadge delay={0.1}>FastAPI</TechBadge>
            <TechBadge delay={0.2}>PostgreSQL</TechBadge>
            <TechBadge delay={0.3}>Google Gemini</TechBadge>
            <TechBadge delay={0.4}>React</TechBadge>
            <TechBadge delay={0.5}>Python</TechBadge>
            <TechBadge delay={0.6}>Tailwind CSS</TechBadge>
            <TechBadge delay={0.7}>Docker</TechBadge>
          </div>
        </motion.div>
      </div>

      <style jsx>{`
        .stars, .stars2, .stars3 {
          position: absolute;
          width: 1px;
          height: 1px;
          background: transparent;
          box-shadow: 
            ${Array.from({ length: 100 }, () => 
              `${Math.random() * 2000}px ${Math.random() * 2000}px #FFF`
            ).join(', ')};
          animation: animStar 50s linear infinite;
        }
        
        .stars2 {
          width: 2px;
          height: 2px;
          box-shadow: 
            ${Array.from({ length: 50 }, () => 
              `${Math.random() * 2000}px ${Math.random() * 2000}px #FFF`
            ).join(', ')};
          animation: animStar 100s linear infinite;
        }
        
        .stars3 {
          width: 3px;
          height: 3px;
          box-shadow: 
            ${Array.from({ length: 25 }, () => 
              `${Math.random() * 2000}px ${Math.random() * 2000}px #FFF`
            ).join(', ')};
          animation: animStar 150s linear infinite;
        }

        @keyframes animStar {
          from { transform: translateY(0px); }
          to { transform: translateY(-2000px); }
        }
      `}</style>
    </div>
  );
}

function FeatureCard({ icon, title, description, onClick, gradient, delay }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 50 },
        visible: { opacity: 1, y: 0 }
      }}
      whileHover={{ 
        scale: 1.05,
        rotate: [0, 1, -1, 0],
        transition: { duration: 0.3 }
      }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`bg-gradient-to-br ${gradient} rounded-2xl p-6 shadow-xl cursor-pointer border border-white/20 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 group`}
    >
      <motion.div
        whileHover={{ rotate: 360 }}
        transition={{ duration: 0.6 }}
        className="text-white mb-4 bg-white/20 w-16 h-16 rounded-xl flex items-center justify-center group-hover:bg-white/30 transition-colors"
      >
        {icon}
      </motion.div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-white/80 text-sm">{description}</p>
    </motion.div>
  );
}

function KeyFeature({ emoji, title, description }) {
  return (
    <motion.div
      whileHover={{ x: 10 }}
      className="border-l-4 border-blue-400 pl-4 py-2 bg-white/5 rounded-r-lg hover:bg-white/10 transition-colors"
    >
      <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
        <span className="text-2xl">{emoji}</span>
        {title}
      </h4>
      <p className="text-blue-200 text-sm">{description}</p>
    </motion.div>
  );
}

function TechBadge({ children, delay }) {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.5 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.3 }}
      whileHover={{ scale: 1.1, rotate: 5 }}
      className="px-6 py-3 bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur-sm text-white rounded-full font-medium border border-blue-400/30 hover:border-blue-400/60 transition-all cursor-pointer"
    >
      {children}
    </motion.span>
  );
}
