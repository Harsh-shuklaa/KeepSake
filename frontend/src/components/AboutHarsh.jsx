import { motion } from "framer-motion";
import { Heart, Briefcase, MapPin, Music, Film, Save, Check, X } from "lucide-react";
import harshPhoto from "../assets/harshnew.jpeg";

const AboutHarsh = () => {
  const profile = {
    name: "Harsh",
    age: 22,
    city: "Haryana",
    work: "Student / Developer",
    dream: "To build a startup",
    loveLanguage: "Acts of Service",
    greenFlags: ["Loyal ❤️", "Caring 🫶", "Ambitious 🚀"],
    song: "Perfect - Ed Sheeran",
    movie: "The Notebook",
    oneLine: "Simple guy with big dreams.",
    photo: harshPhoto,
  };

  const quiz = {
    replyFast: true,
    jealousy: 50,
    lateNightTalks: true,
    clingy: true,
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">

      {/* PROFILE */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}>
        <div className="relative rounded-3xl p-8 border shadow-xl bg-white">

          <Heart className="absolute top-0 right-0 opacity-10" size={120} />

          <div className="flex flex-col md:flex-row gap-8 items-center">

            <img
              src={profile.photo}
              alt="Harsh"
              className="w-40 h-40 rounded-full object-cover border"
            />

            <div className="space-y-4 text-center md:text-left">

              <h2 className="text-3xl font-bold">
                {profile.name}, {profile.age}
              </h2>

              <p className="flex items-center gap-2 justify-center md:justify-start text-gray-500">
                <MapPin size={16} /> {profile.city}
                <Briefcase size={16} /> {profile.work}
              </p>

              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                {profile.greenFlags.map((f, i) => (
                  <span key={i} className="bg-pink-100 px-3 py-1 rounded-full text-sm">
                    {f}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl">
                <p><b>Dream:</b> {profile.dream}</p>
                <p><b>Love:</b> {profile.loveLanguage}</p>

                <p className="flex items-center gap-1">
                  <Music size={14} /> {profile.song}
                </p>

                <p className="flex items-center gap-1">
                  <Film size={14} /> {profile.movie}
                </p>
              </div>

              <p className="italic text-red-500">"{profile.oneLine}"</p>

              <button className="bg-red-500 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                <Save size={16} /> Resume
              </button>

            </div>
          </div>
        </div>
      </motion.div>

      {/* QUIZ */}
      <div className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow">

        <h3 className="text-xl font-bold text-center mb-4">
          Boyfriend Type 🤔
        </h3>

        <div className="space-y-3">

          <Row label="Replies fast ⚡" value={quiz.replyFast} />
          <Row label="Late night talks 🌙" value={quiz.lateNightTalks} />
          <Row label="Clingy 🥺" value={quiz.clingy} />

          <div>
            <p className="flex justify-between text-sm">
              Jealousy <span>{quiz.jealousy}%</span>
            </p>
            <div className="bg-gray-200 h-2 rounded">
              <div
                className="bg-red-500 h-2 rounded"
                style={{ width: `${quiz.jealousy}%` }}
              />
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};

const Row = ({ label, value }) => (
  <div className="flex justify-between bg-gray-50 p-2 rounded">
    <span>{label}</span>
    {value ? <Check className="text-green-500" /> : <X className="text-red-500" />}
  </div>
);

export default AboutHarsh;