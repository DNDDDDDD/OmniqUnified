import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, BookOpen, ArrowRight, CheckCircle } from "lucide-react";
import Header from "@/components/header";
import { t } from "@/lib/translations";

interface Country {
  code: string;
  name: string;
  flag: string;
  language: string;
}

interface Test {
  id: string;
  name: string;
  description: string;
  subjects: string[];
  duration: string;
  level?: string;
  countryCode: string;
}

const countries: Country[] = [
  { code: "UA", name: "Ukraine", flag: "🇺🇦", language: "uk" },
  { code: "US", name: "United States", flag: "🇺🇸", language: "en" },
  { code: "PL", name: "Poland", flag: "🇵🇱", language: "pl" },
  { code: "CA", name: "Canada", flag: "🇨🇦", language: "en" }
];

const tests: Test[] = [
  {
    id: "nmt",
    name: "National Multi-Subject Test (NMT)",
    description: "Comprehensive standardized test for university admission in Ukraine",
    subjects: ["Ukrainian Language", "Mathematics", "History", "Foreign Language"],
    duration: "4 hours",
    countryCode: "UA"
  },
  {
    id: "sat",
    name: "SAT: Scholastic Assessment Test",
    description: "Standardized test widely used for college admissions in the United States",
    subjects: ["Reading & Writing", "Mathematics"],
    duration: "3 hours",
    countryCode: "US"
  },
  {
    id: "matura-basic",
    name: "Matura Exam (Basic Level)",
    description: "Polish secondary school leaving examination - basic level",
    subjects: ["Polish Language", "Mathematics", "Foreign Language"],
    duration: "3.5 hours",
    level: "Basic",
    countryCode: "PL"
  },
  {
    id: "matura-extended",
    name: "Matura Exam (Extended Level)",
    description: "Polish secondary school leaving examination - extended level",
    subjects: ["Polish Language", "Mathematics", "Sciences", "Humanities"],
    duration: "5 hours",
    level: "Extended",
    countryCode: "PL"
  },
  {
    id: "alberta-diploma",
    name: "Alberta Diploma Exams",
    description: "Provincial standardized exams for Grade 12 students in Alberta",
    subjects: ["Math 30-1/2", "English 30-1", "Biology 30", "Chemistry 30", "Social Studies 30"],
    duration: "3 hours per subject",
    level: "Grade 12",
    countryCode: "CA"
  },
  {
    id: "ontario-osslt",
    name: "Ontario Secondary School Literacy Test (OSSLT)",
    description: "Provincial literacy test for Grade 10 students in Ontario",
    subjects: ["Reading Comprehension", "Writing Skills"],
    duration: "2.5 hours",
    level: "Grade 10",
    countryCode: "CA"
  },
  {
    id: "bc-literacy",
    name: "BC Literacy Assessment / Numeracy 10",
    description: "Provincial literacy and numeracy assessments for BC students",
    subjects: ["Reading Analysis", "Written Communication", "Numeracy Skills"],
    duration: "4 hours total",
    level: "Grade 10-12",
    countryCode: "CA"
  }
];

export default function CountrySelection() {
  const [, setLocation] = useLocation();
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [selectedTest, setSelectedTest] = useState<string>("");

  // Get user data to check if logged in
  const { data: user } = useQuery<any>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // Filter countries - show only Canada for logged-in users
  const availableCountries = user ? countries.filter(c => c.code === "CA") : countries;
  
  // Auto-select Canada for logged-in users
  if (user && !selectedCountry && availableCountries.length === 1) {
    setSelectedCountry("CA");
  }

  const availableTests = tests.filter(test => test.countryCode === selectedCountry);

  const handleCountrySelect = (countryCode: string) => {
    setSelectedCountry(countryCode);
    setSelectedTest(""); // Reset test selection when country changes
  };

  const handleTestSelect = (testId: string) => {
    setSelectedTest(testId);
  };

  const handleStartPractice = () => {
    const selectedTestData = tests.find(test => test.id === selectedTest);
    if (selectedTestData) {
      // Store selection in localStorage for use across the app
      localStorage.setItem('selectedCountry', selectedCountry);
      localStorage.setItem('selectedTest', selectedTest);
      localStorage.setItem('selectedTestData', JSON.stringify(selectedTestData));
      
      // Navigate to appropriate practice page based on test
      if (selectedTest === 'nmt') {
        setLocation('/nmt-practice');
      } else if (selectedTest === 'sat') {
        setLocation('/sat-practice');
      } else if (selectedTest.includes('matura')) {
        setLocation('/matura-practice');
      } else if (selectedTest.includes('alberta') || selectedTest.includes('ontario') || selectedTest.includes('bc')) {
        setLocation('/canada-practice');
      } else {
        setLocation('/practice'); // Generic practice page
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {user ? "Choose Your Canadian Provincial Test" : "Choose Your Country & Test"}
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {user 
              ? "Select from Alberta Diploma Exams, Ontario OSSLT, or BC Literacy/Numeracy assessments to start your practice journey"
              : "Select your country to see available standardized tests and start your preparation journey"
            }
          </p>
        </div>

        {/* Step 1: Country Selection */}
        {!user && (
          <div className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
              <span className="bg-sky-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold mr-3">1</span>
              Select Your Country
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {availableCountries.map((country) => (
                <Card 
                  key={country.code}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                    selectedCountry === country.code 
                      ? 'ring-2 ring-sky-500 bg-sky-50' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => handleCountrySelect(country.code)}
                >
                  <CardContent className="p-6 text-center">
                    <div className="text-4xl mb-3">{country.flag}</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{country.name}</h3>
                    {selectedCountry === country.code && (
                      <CheckCircle className="text-sky-500 mx-auto" size={24} />
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Test Selection */}
        {selectedCountry && (
          <div className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
              <span className="bg-sky-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold mr-3">{user ? "1" : "2"}</span>
              Choose Your Test
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {availableTests.map((test) => (
                <Card 
                  key={test.id}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                    selectedTest === test.id 
                      ? 'ring-2 ring-sky-500 bg-sky-50' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => handleTestSelect(test.id)}
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg text-gray-900">{test.name}</CardTitle>
                        {test.level && (
                          <Badge variant="secondary" className="mt-1">{test.level}</Badge>
                        )}
                      </div>
                      {selectedTest === test.id && (
                        <CheckCircle className="text-sky-500" size={20} />
                      )}
                    </div>
                    <CardDescription className="text-gray-600">
                      {test.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <BookOpen className="mr-2" size={16} />
                        <span>Subjects: {test.subjects.join(", ")}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Clock className="mr-2" size={16} />
                        <span>Duration: {test.duration}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Continue Button */}
        {selectedTest && (
          <div className="text-center">
            <Button 
              onClick={handleStartPractice}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-200"
              size="lg"
            >
              Start Practice Test
              <ArrowRight className="ml-2" size={20} />
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}