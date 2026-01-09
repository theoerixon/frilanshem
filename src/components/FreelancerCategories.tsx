import { motion } from "framer-motion";
import { Code, Palette, PenTool, Camera, Video, TrendingUp, Brush, Smartphone } from "lucide-react";

const categories = [
  { name: "Webbutvecklare", icon: Code, description: "Hemsidor, webbappar och e-handel", formValue: "webdev" },
  { name: "Grafisk designer", icon: Palette, description: "Logotyper, varumärken och visuell identitet", formValue: "design" },
  { name: "Copywriter", icon: PenTool, description: "Texter som engagerar och säljer", formValue: "copywriting" },
  { name: "Fotograf", icon: Camera, description: "Professionella bilder för alla ändamål", formValue: "photo" },
  { name: "Videograf", icon: Video, description: "Filmproduktion och videoinnehåll", formValue: "video" },
  { name: "Marknadsförare", icon: TrendingUp, description: "Strategier för tillväxt och synlighet", formValue: "marketing" },
  { name: "Illustratör", icon: Brush, description: "Unika illustrationer och grafik", formValue: "design" },
  { name: "App-utvecklare", icon: Smartphone, description: "Mobilappar för iOS och Android", formValue: "webdev" },
];

interface FreelancerCategoriesProps {
  onCategoryClick?: (categoryValue: string) => void;
}

const FreelancerCategories = ({ onCategoryClick }: FreelancerCategoriesProps) => {
  return (
    <section className="py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold">Våra kompetensområden</h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
            Hitta rätt expertis för ditt projekt bland våra noggrant utvalda frilansare
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category, index) => {
            const Icon = category.icon;
            return (
              <motion.div
                key={category.name}
                className="bg-background rounded-xl p-6 text-center hover:shadow-lg transition-all duration-300 group cursor-pointer hover:scale-[1.02]"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onClick={() => onCategoryClick?.(category.formValue)}
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary/10 transition-colors duration-300">
                  <Icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{category.name}</h3>
                <p className="text-sm text-muted-foreground">{category.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FreelancerCategories;
