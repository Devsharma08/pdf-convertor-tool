import React, { useState } from 'react';

  //comment add by dev
// start

// import {
//   doc, getDoc, getFirestore, collection, addDoc,updateDoc,
//   serverTimestamp, query, where, getDocs,setDoc,deleteDoc 
// } from 'firebase/firestore';
// import { getAuth } from 'firebase/auth';
// import {
//   getStorage, ref, uploadString,  uploadBytesResumable,
//   getDownloadURL
// } from 'firebase/storage';
// import BackHomeButton from '../components/BackHomeButton';
// import RazorpayButton from '../components/RazorpayButton';

// end

import { useEffect,useRef  } from 'react';
import { useLocation } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

import { jsPDF } from "jspdf";
import html2pdf from 'html2pdf.js';
import logo from '../New_Logo.png'; // Replace with actual logo path

//import * as pdfjs from "pdfjs-dist";
//const { getDocument, GlobalWorkerOptions } = pdfjs;

// Tell pdfjs where to find the worker
//GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

import * as pdfjsLib from "pdfjs-dist/webpack";

function Eascode_Agent_Lesson() {
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [questionType, setQuestionType] = useState('');
  const [extraInfo, setExtraInfo] = useState('');
  const [aiResult, setAiResult] = useState('');
  const [generationsLeft, setGenerationsLeft] = useState('');
  const [message, setMessage] = useState('');
  const [standard, setStandard] = useState('unspecified');
  const [school, setSchool] = useState('unspecified');
  const [showMasterTextDropdown, setShowMasterTextDropdown] = useState(false);
  const [masterTextOptions, setMasterTextOptions] = useState([]);
  const [selectedMasterText, setSelectedMasterText] = useState('');
   const [format, setFormat] = useState('');
   const [lessonName,setlessonName] = useState('');
   const [ Premiumenddate,setPremiumenddate ] = useState('');

   const [loading, setLoading] = useState(false);

  const [savedLessons, setSavedLessons] = useState([]);
  //const [selectedLessonId, setSelectedLessonId] = useState('');

  const [selectedLessonText, setSelectedLessonText] = useState('');

  const [selectedLessonIds, setSelectedLessonIds] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [selectedlessonName, setselectedlessonName] = useState('');
  const [UserType,setUserType]=useState('');

  const [hideDownloaded, setHideDownloaded] = useState(false);


    // Hover state management
    const [hoveredBtn, setHoveredBtn] = useState(null);
    const [hoveredDrawerItem, setHoveredDrawerItem] = useState(null);
    const [hoveredButton, setHoveredButton] = useState(null);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

    const [description, setDescription] = useState('');
    const [topicName, setTopicName] = useState('');

    const [difficulty, setdifficulty] = useState('Hard');

   const uploadtopicname = useRef('');

  const auth = getAuth();
  const db = getFirestore();
  const storage = getStorage();
  const user = auth.currentUser;

  const location = useLocation();

  const [showReview, setShowReview] = useState(false);
const [reviewPromise, setReviewPromise] = useState(null);
const [review, setReview] = React.useState(null);


const getToday = () => {
  const d = new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are 0-based
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return `${day}${month}${year}_${hours}${minutes}${seconds}`;

};

// Only runs once per component mount
const [internal_file_identifier] = useState(() => {
  return user.uid + '_AI_Worksheet_' + getToday();
});


const get7DayWindow = () => {
  const now = new Date();
  return new Date(now.setDate(now.getDate() - 30));
};

  const [subjectList, setSubjectList] = useState([]);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        if (!standard) return; // Don't fetch unless we have the user's standard

        const q = query(collection(db, 'Standard_Subject_Topic_Master'), where('Standard', '==', parseInt(standard)));
        const snapshot = await getDocs(q);
        const subjectsData = snapshot.docs.map(doc => doc.data().Subject);
        // Deduplicate and sort
        const uniqueSortedSubjects = [...new Set(subjectsData)].sort();

        setSubjectList(uniqueSortedSubjects);
      } catch (error) {
        console.error('Error fetching subjects:', error);
      }
    };

    fetchSubjects();
  }, [standard]);

async function askForReview() {
  return new Promise((resolve) => {
    setShowReview(true);
    setReviewPromise(true);
  });
}

async function fetchAIResponse(prompt) {
  try {
    // First try OpenAI API
    const openaiResponse = await fetch("https://us-central1-project-x-demo-6329b.cloudfunctions.net/callOpenAI", {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        temperature: 0.9,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (openaiResponse.ok) {
      const data = await openaiResponse.json();
      const content = data.choices[0]?.message?.content;
      //alert(content);
      return content;
    } else {
      console.warn('OpenAI failed, falling back to Gemini:', await openaiResponse.text());
    }
  } catch (err) {
    console.error('OpenAI error:', err);
    
  }

  // Try Gemini as fallback
  try {
    const geminiResponse = await fetch("https://us-central1-project-x-demo-6329b.cloudfunctions.net/callGemini", // replace with your key
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        }),
      }
    );

    if (geminiResponse.ok) {
      const geminiData = await geminiResponse.json();
      //alert(geminiData);
      const content = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
      return content;
    } else {
      console.warn('Gemini failed:', await geminiResponse.text());
    }
  } catch (err) {
    console.error('Gemini error:', err);
  }

  // If both fail
  alert("All AI engines failed. Try again later.");
  return null;
}

  useEffect(() => {
    const state = location.state;
    if (state) {
      if (state.selectedLessonIds) setSelectedLessonIds(state.selectedLessonIds);
      if (state.subject) setSubject(state.subject);
    }
  }, [location.state]);

  useEffect(() => {
    if (selectedLessonIds && savedLessons.length > 0) {
      const selected = savedLessons.find(l => l.id === selectedLessonIds);
      if (selected) {
        setSelectedLessonText(selected.text || '');
      }
    }
  }, [savedLessons, selectedLessonIds]);

useEffect(() => {
  const fetchSavedLessons = async () => {
    if (!user) return;

    const coreSubjects = ['English Language', 'Hindi Language', 'Maths'];

    const snapshot = await getDocs(collection(db, 'Saved_lessons'));
    const lessons = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(item =>
        (item.email === user.email || item.sharedWith === 'parents') &&
        item.school === school &&
        (
          coreSubjects.includes(item.subject) || 
          item.standard === standard
        )
      );
      setSavedLessons(lessons);
      }

  fetchSavedLessons();
}, [user,standard,db]);

useEffect(() => {
  if (!user) return;

  const fetchProfileAndGenerations = async () => {
    try {
      // 1️⃣ Fetch profile first
      const profileRef = doc(db, 'profiles', user.uid);
      const profileSnap = await getDoc(profileRef);

      if (!profileSnap.exists()) return;

      const profileData = profileSnap.data();
      const type = profileData.paidUser || false;
      const endDate = profileData.paidUser_End_Date
        ?.toDate?.()
        ?.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        .replace(/ /g, '-') || 'Not Set';

      setStandard(profileData.standard || 'unspecified');
      setSchool(profileData.school || 'unspecified');
      setUserType(type);
      setPremiumenddate(endDate);

      //alert(`UserType: ${type}`);
      //alert(`Premiumenddate: ${endDate}`);

      // 2️⃣ Now check generation count
      const todays_date = `${String(new Date().getDate()).padStart(2, '0')}-${["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][new Date().getMonth()]}-${new Date().getFullYear()}`;

      //alert(`todays_date: ${todays_date}`);

      // Paid & active
      if (type === true && new Date(endDate) >= new Date(todays_date)) {
        setGenerationsLeft(999);
        //alert("Logged in as a premium user");
        return;
      }

      // Paid but expired
      if (type === true && new Date(endDate) < new Date(todays_date)) {
        alert("The Premium Eascode Service has ended.");
        await deleteDoc(doc(db, 'weekly_generations', user.uid));
        await updateDoc(doc(db, 'profiles', user.uid), { paidUser: false });
        return;
      }

      //alert(user.uid);

      // Free user limit check
      const uid = user.uid;
      const docRef = doc(db, 'weekly_generations', uid);
      const docSnap = await getDoc(docRef);
      const sevenDaysAgo = get7DayWindow();

     

      if (!docSnap.exists()) {
        await setDoc(docRef, { timestamps: [] });
        setGenerationsLeft(25);
      } else {
        const data = docSnap.data();
        const recentTimestamps = (data.timestamps || []).filter(ts => new Date(ts) >= sevenDaysAgo);
        setGenerationsLeft(25 - recentTimestamps.length);
      }

    } catch (err) {
      console.error("Error fetching profile or generation count:", err);
    }
  };

  fetchProfileAndGenerations();
}, [user, db]);

const update_downloaded_ai_file = async (stars,internal_file_identifier) => {

  const docRef = await addDoc(collection(db, "ai_generated_worksheets_feedback"), {
  userId: user?.uid || "anonymous",
  subject,
  timestamp: serverTimestamp(),
  Eascode_internal_file_identifier: internal_file_identifier,
  stars:stars,
  difficulty:difficulty
});


}

const handleGenerate_School = async () => {
  uploadtopicname.current = selectedTopics;

 let textContent = "";

  try {

     // 🔹 Load user profile (unchanged)
    const profileRef = doc(db, "profiles", user?.uid);
    const profileSnap = await getDoc(profileRef);
    if (profileSnap.exists()) {
      const profileData = profileSnap.data();
      setStandard(profileData.standard || "unspecified");
    }
  } catch (err) {
    console.error("Error fetching template or profile:", err);
    alert("Error while loading/parsing PDF: " + err.message);
  }

  //alert(`standard`+standard);
  //alert(`subject`+subject);
  //alert(`school`+school);

    // 🔹 1. Get template URL from Firestore
    const templateQuery = query(
      collection(db, "worksheet_school_templates"),
      where("standard", "==", standard),
      where("subject", "==", subject),
      where("school", "==", school)
    );

    //alert(templateQuery);

    const snap = await getDocs(templateQuery);

    if (snap.empty) {
      alert(`No Assessment template found for subject: ${subject} and standard: ${standard} 
        Please create Eascode Format Worksheet or choose a different subject`);
      return;
    }
    const template_text = snap.docs[0].data().template;

    //alert(`template_text: ${template_text}`);




  // 🔹 5. Rest of your worksheet generation logic stays the same
  const lessonsForSubject = savedLessons
    .filter((lesson) => lesson.subject === subject)
    .sort((a, b) => (a.lessonName || "").localeCompare(b.lessonName || ""));

  if (
    !subject ||
    (lessonsForSubject.length > 0 && selectedLessonIds.length === 0) ||
    selectedTopics.length === 0
  ) {
    alert("Please Provide Subject, Lesson and Topic");
    return;
  }

  if (generationsLeft <= 0) {
    alert("Monthly Limit reached. Please try later or pay to unlock unlimited usage.");
    return;
  }

  // 🔹 5. Build AI prompt
  const topics = selectedTopics && selectedTopics.length > 0 ? selectedTopics : "";

  let prompt = `Create a worksheet for standard ${standard}.\nSubject: ${subject}. \n`;

  if (selectedLessonText) {
    prompt += `\nHere is the lesson text to be used strictly:\n"""${selectedLessonText}"""\n 
    Use different parts of the lesson to frame the questions not just one section of it \n`;
  }

  prompt += `Use the below sample format, type, and number of questions to create the worksheet:\n${template_text}\n`;

  prompt += `Do not highlight or identify the answer in the question text in any shape or form.\n`;

  if(subject != 'Maths')
  {
      if(difficulty === 'Easy')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions Easy that is small easy to understand sentences for this standard\n`
      }
      if(difficulty === 'Medium')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions medium difficulty that is medium in length but easy to understand sentences for this standard\n`
      }
      if(difficulty === 'Hard')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions hard in difficulty that is longer indepth questions with longer answers\n`
      }
  }

  if(subject === 'Maths')
  {
      if(difficulty === 'Easy')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions Easy for this standard use 2 digit numbers in the questions\n`
      }
      if(difficulty === 'Medium')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions medium difficulty that is use slightly bigger numbers 2-3 digits in the questions\n`
      }
      if(difficulty === 'Hard')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions hard in difficulty that is use big numbers 3-4 digits in the questions,complex scenarios\n`
      }
  }

  if (extraInfo.length > 0) {
    prompt += `Please use the following instructions to frame the questions: ${extraInfo}\n`;
  }

  prompt += `Group all the questions first. After all questions, give the answers section.\nPlease avoid any suggestions or comments in the output.\n`;

  //alert(prompt);
  
  // 🔹 6. Call Gemini
  setMessage("Generating School Format Worksheet from AI...");
  setLoading(true);

  try {
    const content = await fetchAIResponse(prompt);

    if (!content) {
      alert("Failed to generate response from AI.");
      setMessage("AI did not return a response.");
      return;
    }

    setAiResult(content);

    const docRef = await addDoc(collection(db, "ai_generated_worksheets"), {
      userId: user?.uid || "anonymous",
      subject,
      topics,
      questionType,
      extraInfo,
      content,
      timestamp: serverTimestamp(),
      Eascode_internal_file_identifier:internal_file_identifier,
      difficulty:difficulty
    });

    const storageRef = ref(storage, `ai_worksheets/${user?.uid}/${docRef.id}.txt`);
    await uploadString(storageRef, content);

    // 🔹 7. Track weekly generations
    const uid = user.uid;
    const doc_Generation = doc(db, "weekly_generations", uid);
    const docSnap = await getDoc(doc_Generation);
    const now = new Date().toISOString();
    const oldTimestamps = (docSnap.data()?.timestamps || []).filter(
      (ts) => new Date(ts) >= get7DayWindow()
    );

    const updatedTimestamps = [...oldTimestamps, now];
    await setDoc(doc_Generation, { timestamps: updatedTimestamps });

    const todays_date = `${String(new Date().getDate()).padStart(2, "0")}-${[
      "JAN",
      "FEB",
      "MAR",
      "APR",
      "MAY",
      "JUN",
      "JUL",
      "AUG",
      "SEP",
      "OCT",
      "NOV",
      "DEC",
    ][new Date().getMonth()]}-${new Date().getFullYear()}`;

    if (UserType === true && new Date(Premiumenddate) >= new Date(todays_date)) {
      setGenerationsLeft(999);
    } else {
      setGenerationsLeft(25 - updatedTimestamps.length);
    }

    setMessage("Generation successful!");
  } catch (err) {
    console.error(err);
    alert("Something went wrong: " + err.message);
    setMessage("Failed to generate. Please try again.");
  } finally {
    setLoading(false);
    setSelectedLessonIds([]);
    setSelectedLessonText("");
    setTopic("");
    setQuestionType("");
    setExtraInfo("");
    setSelectedTopics([]);
  }
};



  const handleGenerate = async () => {

    //alert(subject);
    //alert(selectedlessonName);
    //alert(selectedTopics);
    uploadtopicname.current = selectedTopics;
    //alert(uploadtopicname.current);

    //return;

   try {
      
      const profileRef = doc(db, 'profiles', user?.uid);
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        const profileData = profileSnap.data();
        setStandard(profileData.standard || 'unspecified');
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
    }

    const lessonsForSubject = savedLessons
          .filter((lesson) => lesson.subject === subject)
          .sort((a, b) => (a.lessonName || '').localeCompare(b.lessonName || ''));

    if (
      !subject ||
      (lessonsForSubject.length > 0 && selectedLessonIds.length === 0) ||
      selectedTopics.length === 0
    ) {
      alert('Please Provide Subject, Lesson and Topic');
      return;
    }

    if (generationsLeft <= 0) {
      alert('Monthly Limit reached. Please try later or pay to unlock unlimited usage.');
      return;
    }

// 👇 Use selectedTopics if available, otherwise fall back to default list
  const topics = selectedTopics && selectedTopics.length > 0 ? selectedTopics : '';

function getQuestionTypes(subject, topic) {
  const questionTypes = {
    "English Literature": [
      "Question and Answers",
      "Complete the Sentences",
      "Who Said to Whom",
      "Answer in One Word",
      "What is the Meaning of the Following Words",
      "Fill in the Blanks",
      "Make Sentences",
      "Match the Following",
      "True or False"
    ],
    "Hindi Literature": [
      "Question and Answers",
      "Complete the Sentences",
      "Who Said to Whom",
      "Answer in One Word",
      "What is the Meaning of the Following Words",
      "Fill in the Blanks",
      "Make Sentences",
      "Match the Following",
      "True or False"
    ],
    "English Language": [
      "Fill in the Blanks",
      //"Answer in One Word",
      //"Match the Following",
      //"Multiple Choice Questions",
      "Paragraph to fill",
      "rewrite the sentence with correct usage",
      "Identify"
    ],
    "Hindi Language": [
      "Fill in the Blanks",
      //"Answer in One Word",
      //"Match the Following",
      //"Multiple Choice Questions",
      "Paragraph to fill",
      "rewrite the sentence with correct usage",
      "Identify"
    ],
    "EVS": [
      "Question and Answers",
      "Complete the Sentences",
      "Answer in One Word",
      "Fill in the Blanks",
      "Match the Following",
      "True or False",
      "Multiple Choice Questions",
      "Scrambled One Word"
    ],
    "GK": [
      "Complete the Sentences",
      "Answer in One Word",
      "Fill in the Blanks",
      "Match the Following",
      "True or False",
      "Multiple Choice Questions",
      "Scrambled One Word"
    ],
    "Moral Science": [
      "Question and Answers",
      "Complete the Sentences",
      "Answer in One Word",
      "What is the Meaning of the Following Words",
      "Fill in the Blanks",
      "Make Sentences",
      "Match the Following",
      "True or False",
      "Multiple Choice Questions"
    ],
    "Social Studies": [
      "Complete the Sentences",
      "Answer in One Word",
      "Fill in the Blanks",
      "Match the Following",
      "Jumbled Words",
      "True or False",
      "Multiple Choice Questions",
      "Scrambled One Word"
    ],
    "Science": [
      "Complete the Sentences",
      "Answer in One Word",
      "Fill in the Blanks",
      "Match the Following",
      "Jumbled Words",
      "True or False",
      "Multiple Choice Questions",
      "Scrambled One Word"
    ],
    "Other": [
      "Complete the Sentences",
      "Answer in One Word",
      "Fill in the Blanks",
      "Match the Following",
      "True or False",
      "Multiple Choice Questions",
      "Scrambled One Word"
    ]
  };

  const mathsQuestionTypesByTopic = {
    "Addition": ["Fill in the Blanks", "Multiple Choice Questions"],
    "Ascending and Descending Order": ["Arrange in Order", "Fill in the Blanks"],
    "Comparison": ["Greater or Smaller", "Multiple Choice Questions"],
    "Division": ["Fill in the Blanks", "Story Sums"],
    "Four Digit Addition and Subtraction": ["Fill in the Blanks", "Story Sums"],
    "Missing Numbers": ["Fill in the Blanks", "Multiple Choice Questions"],
    "Multiplication": ["Fill in the Blanks", "Story Sums"],
    "Number Names": ["Write the Number", "Write the Name"],
    "Repeated Addition": ["Fill in the Blanks"],
    "Repeated Multiplication": ["Fill in the Blanks"],
    "Repeated Subtraction": ["Fill in the Blanks"],
    "StorySums for Addition and Subtraction": ["Fill in the Blanks"],
    "StorySums for Multiplication and Division": ["Fill in the Blanks"],
    "Subtraction": ["Fill in the Blanks", "Multiple Choice Questions"],
    "Two Digit Multiplication": ["Fill in the Blanks", "Story Sums"]
  };

  if (subject === "Maths") {
    return mathsQuestionTypesByTopic[topic] || [];
  } else {
    return questionTypes[subject] || [];
  }
}



  let prompt = `Create a worksheet for standard ${standard}.\nSubject: ${subject}. \n`;


  if (selectedLessonText) {
    prompt += `\nHere is the lesson text to be used strictly:\n"""${selectedLessonText}"""\n 
    Use different parts of the lesson to frame the questions not just one section of it \n`;
  }

  prompt += `Do not highlight or identify the answer in the question text in any shape or form,
    For each of the following topics and question types, 
    create 10 sample questions, different from each other across topics and question type:\n`;

for (let topic of topics) {
  prompt += `\nTopic: ${topic}\n`;
  if (topic === 'Who Said to Whom') {
    prompt += `- Multiple Choice Questions\n`;
  } else {
    for (let type of getQuestionTypes(subject,topic)) {
      prompt += `- ${type}\n`;
    }
  }
}

  if(subject != 'Maths')
  {
      if(difficulty === 'Easy')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions Easy that is small easy to understand sentences for this standard\n`
      }
      if(difficulty === 'Medium')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions medium difficulty that is medium in length but easy to understand sentences for this standard\n`
      }
      if(difficulty === 'Hard')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions hard in difficulty that is longer indepth questions with longer answers\n`
      }
  }

  if(subject === 'Maths')
  {
      if(difficulty === 'Easy')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions Easy for this standard use 2 digit numbers in the questions\n`
      }
      if(difficulty === 'Medium')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions medium difficulty that is use slightly bigger numbers 2-3 digits in the questions\n`
      }
      if(difficulty === 'Hard')
      {
        prompt +=`Also Please use the following instructions to frame the questions Keep the questions hard in difficulty that is use big numbers 3-4 digits in the questions,complex scenarios\n`
      }
  }

  if(extraInfo.length > 0)
  {
    prompt +=`Please use the following instructions to frame the questions :  ${extraInfo}`
  }

  prompt += `\nGroup all the questions first. After all questions, give the answers section.\n
  Please avoid any suggestions or comments in the output.\n`;



    setMessage(`Generating Worksheet from AI...`);

    setLoading(true);

    try {
      
      const content = await fetchAIResponse(prompt);

      if (!content) {
        alert('Failed to generate response from AI.');
        setMessage('AI did not return a response.');
        return;
      }

      setAiResult(content);

      const docRef = await addDoc(collection(db, 'ai_generated_worksheets'), {
        userId: user?.uid || 'anonymous',
        subject,
        topics,
        questionType,
        extraInfo,
        content,
        timestamp: serverTimestamp(),
        Eascode_internal_file_identifier:internal_file_identifier,
        difficulty:difficulty
      });

      const storageRef = ref(storage, `ai_worksheets/${user?.uid}/${docRef.id}.txt`);
      await uploadString(storageRef, content);


      const uid = user.uid;
      const doc_Generation = doc(db, 'weekly_generations', uid);
      const docSnap = await getDoc(doc_Generation);
      const now = new Date().toISOString();
      const oldTimestamps = (docSnap.data()?.timestamps || []).filter(ts => {
      return new Date(ts) >= get7DayWindow();
      });

      const updatedTimestamps = [...oldTimestamps, now];
      await setDoc(doc_Generation, { timestamps: updatedTimestamps });

      const todays_date = `${String(new Date().getDate()).padStart(2, '0')}-${["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][new Date().getMonth()]}-${new Date().getFullYear()}`;
 
      if (UserType === true && new Date(Premiumenddate) >= new Date(todays_date)) {
      setGenerationsLeft(999);
      //alert('x');
    //alert(`user type`+UserType);
    //alert(`Premiumenddate`+Premiumenddate);
    //alert(`todays_date`+todays_date);
      }
      else{
       setGenerationsLeft(25 - updatedTimestamps.length); 
             //alert('y');
    //alert(`user type`+UserType);
    //alert(`Premiumenddate`+Premiumenddate);
    //alert(`todays_date`+todays_date);
      }

      setMessage('Generation successful!');

      

    } catch (err) {
      console.error(err);
      alert('Something went wrong: ' + err.message);
      setMessage('Failed to generate. Please try again.');
    }
    finally {
    setLoading(false); // 🔓 Re-enable UI
    setSelectedLessonIds([]); 
    setSelectedLessonText(''); 
    setTopic('');
    setQuestionType('');
    setExtraInfo('');
    setSelectedTopics([]);

    //alert(subject);
    //alert(selectedLessonIds);
    //alert(selectedTopics);



  }
  };

    const generatePdfBlob = async () => {
    return new Promise((resolve, reject) => {

      const wrapper = document.createElement('div');
      wrapper.style.position = 'relative';
      wrapper.style.fontFamily = 'Arial, sans-serif';
      wrapper.style.whiteSpace = 'pre-wrap';
      wrapper.style.padding = '40px 40px 40px 40px'; // top, right, bottom, left;
      wrapper.style.width = '90%';

      // Add image
      const placeholderImage = document.createElement('img');
      placeholderImage.src = logo; // <-- replace with actual URL or base64
      placeholderImage.style.display = 'block';
      placeholderImage.style.margin = '0 auto'; // center
      placeholderImage.style.width = '150px';   // adjust size
      placeholderImage.style.height = 'auto';
      wrapper.appendChild(placeholderImage);

      // Add placeholder (first half of first page)
      const placeholder = document.createElement('div');
      placeholder.innerText = 'Eascode';
      placeholder.style.fontSize = '48px';
      placeholder.style.fontWeight = 'bold';
      placeholder.style.textAlign = 'center';
      placeholder.style.marginTop = '10px';
      placeholder.style.marginBottom = '10px';
      wrapper.appendChild(placeholder);

      const placeholder_value = document.createElement('div');
      placeholder_value.innerText = 'For Parents by Parents';
      placeholder_value.style.fontSize = '24px';
      placeholder_value.style.fontWeight = 'bold';
      placeholder_value.style.textAlign = 'center';
      placeholder_value.style.marginTop = '10px';
      placeholder_value.style.marginBottom = '10px';
      wrapper.appendChild(placeholder_value);

    // Add label before URL
    const toolUrlLabel = document.createElement('div');
    toolUrlLabel.innerText = 'For more worksheets based on your school syllabus and pattern visit : :'; 
    toolUrlLabel.style.fontSize = '16px';
    toolUrlLabel.style.fontWeight = 'bold';
    toolUrlLabel.style.textAlign = 'center';
    toolUrlLabel.style.marginBottom = '5px';
    wrapper.appendChild(toolUrlLabel);

    // Add tool URL (clickable)
    const toolUrl = document.createElement('a');
    toolUrl.href = 'https://eascode.web.app/login'; // <-- replace with your tool URL
    toolUrl.innerText = 'https://eascode.web.app/login';
    toolUrl.style.fontSize = '16px';
    toolUrl.style.color = 'blue';
    toolUrl.style.textAlign = 'center';
    toolUrl.style.display = 'block';
    toolUrl.style.marginBottom = '50px';
    toolUrl.style.textDecoration = 'underline';
    wrapper.appendChild(toolUrl);

      // Actual AI result after placeholder
      const content = document.createElement('div');
      content.innerText = aiResult;
      wrapper.appendChild(content);

      //wrapper.innerText = aiResult;
  
      const watermark = document.createElement('div');
      watermark.innerText = 'Eascode';
      watermark.style.position = 'fixed';
      watermark.style.top = '50%';
      watermark.style.left = '50%';
      watermark.style.transform = 'translate(-50%, -50%) rotate(-30deg)';
      watermark.style.fontSize = '120px';
      watermark.style.color = 'rgba(0, 0, 0, 0.05)';
      watermark.style.zIndex = '0';
      watermark.style.pointerEvents = 'none';
      watermark.style.userSelect = 'none';
      watermark.style.width = '100%';
      watermark.style.textAlign = 'center';
      wrapper.appendChild(watermark);

      // Add legal terms (last page footer)
    const legalTerms = document.createElement('div');
    legalTerms.innerText = 
      'Terms & Conditions:\n\n' +
  'This document is provided for personal use only. Unauthorized copying, ' +
  'reproduction, distribution, or modification of any part of this content is strictly prohibited. ' +
  'No portion of this material may be stored in a retrieval system, transmitted, or otherwise ' +
  'used in any form or by any means—electronic, mechanical, photocopying, recording, or otherwise— ' +
  'without the prior written permission of Eascode. All intellectual property rights, including ' +
  'but not limited to copyrights, trademarks, and design rights, are fully reserved.\n\n' +
  '© Eascode Pvt. Ltd.' + new Date().getFullYear()+ 
  '. \n All rights reserved. Unauthorized use of this document or its contents may result in ' +
  'civil and/or criminal liability under applicable laws.\n\n' +
  'By using, viewing, or distributing this document, you expressly agree to comply with these terms.';

    legalTerms.style.fontSize = '12px';
    legalTerms.style.color = '#444';
    legalTerms.style.textAlign = 'justify';
    legalTerms.style.marginTop = '100px';
    legalTerms.style.padding = '20px 40px';
    wrapper.appendChild(legalTerms);
  
      document.body.appendChild(wrapper);
  
      const opt = {
        margin: 0.5,
        filename: 'temp.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
      };
  
      html2pdf().set(opt).from(wrapper).outputPdf('blob').then((blob) => {
        document.body.removeChild(wrapper);
        resolve(blob);
      }).catch((err) => {
        document.body.removeChild(wrapper);
        reject(err);
      });
    });
  };


  const handleDownload = async () => {

  //const review = await askForReview();

  askForReview();

  const blob = await generatePdfBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Eascode_AI_${subject}_Multiple_Lesson_Multiple_Topics_worksheet.pdf`;
  a.click();
  URL.revokeObjectURL(url);
};

const handleUpload = async () => {

  //alert(uploadtopicname.current);
  //return;

if (!subject || !selectedTopics ) {
      alert('Please fill all required fields.');
      return;
  }

  const selectedLesson = savedLessons.find(lesson => lesson.id === selectedLessonIds);
  const finalLessonName = selectedLesson?.lessonName || '';

  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) {
    alert('User not logged in');
    return;
  }

  const profilesRef = collection(db, 'profiles');
  const querySnapshot = await getDocs(query(profilesRef, where('uid', '==', user.uid)));

  if (querySnapshot.empty) {
    alert('Profile not found for this user.');
    return;
  }

  const profileData = querySnapshot.docs[0].data();
  const dt = getToday();
  const fileName = `Eascode_AI_Std_${profileData.standard}_${subject}_Multiple_Lesson_Multiple_Topics_worksheet_${dt}`;
  const storageRef = ref(storage, `uploads/${fileName}.pdf`);

  const fileBlob = await generatePdfBlob();  // <--- use PDF Blob here

  setUploading(true);

  const uploadTask = uploadBytesResumable(storageRef, fileBlob);

  uploadTask.on(
    'state_changed',
    (snapshot) => {
      const prog = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
      setProgress(prog);
    },
    (error) => {
      console.error(error);
      setUploading(false);
      alert('Error uploading file');
    },
    async () => {
      const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);

      await addDoc(collection(db, 'uploads'), {
          fileName,
          fileUrl: downloadURL,
          description : 'AI generated Worksheet',
          subject,
          topicName : uploadtopicname,
          calculatedFileName: fileName,
          uploadedBy: user.email,
          uid: user.uid,
          uploadTime: serverTimestamp(),
          standard: profileData.standard || '',
          school: profileData.school || '',
          city: profileData.city || '',
          type : 'AI_Worksheet',
          selectedLessonIds,
          lessonName: selectedlessonName
      });

      alert('AI-generated file uploaded successfully!');
      setUploading(false);
      setDescription('');
      setSubject('');
      setTopicName('');
      setProgress(0);
      setAiResult('');
      //navigate('/home');
    }
  );
};


   return (


    <>
      {/* 🔹 Inject CSS here */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes pop {
          0%   { transform: scale(0.9); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    

    <div style={styles.card}>
              {/* <BackHomeButton
                backState={{
                  selectedLessonIds,
                  subject
                }}
                disabled={loading}
              /> */}
      <h2 style={styles.heading}>Eascode Worksheet Generator</h2>
      <p style={{ textAlign: 'center' }}><strong>This Tool will make 1 Worksheet for the selected Subject , Lesson's and Topics</strong></p>


{/* SUBJECT DROPDOWN */}
<div style={{ marginTop: '20px' }}>

      <label ><strong>Choose Subject</strong></label>
      <select
        value={subject}
        disabled={loading}
        onChange={(e) => {
          setSubject(e.target.value);
          setSelectedTopics([]);
          setSelectedLessonIds([]);
}}
        style={dropdownStyle}
      >
        <option value="">Select Subject</option>
        {[...new Set([...subjectList, "English Language", "Hindi Language", "Maths"])]
          .sort()
          .map((subj, idx) => (
            <option key={idx} value={subj}>
              {subj}
            </option>
          ))}
      </select>
    </div>

{subject && (
    <div style={{ marginTop: '20px' }}>
      <label>
        <strong>Choose Difficulty Level </strong>
        <span style={{ color: "red", fontSize: "12px", marginLeft: "5px" }}>
          (change this to attempt questions of varying difficulty*)
        </span>
      </label>
      <select
        value={difficulty}
        onChange={(e) => setdifficulty(e.target.value)}
        required
        style={{
          ...dropdownStyle,
          backgroundColor:
            difficulty === "Easy"
              ? "lightgreen"
              : difficulty === "Medium"
              ? "lightyellow"
              : "lightcoral",
        }}
      >
        <option value="Easy" style={{ backgroundColor: "lightgreen" }}>Easy</option>
        <option value="Medium" style={{ backgroundColor: "lightyellow" }}>Medium</option>
        <option value="Hard" style={{ backgroundColor: "lightcoral" }}>Hard</option>
      </select>
    </div>
)}

{subject && (
  <div style={{ marginTop: '20px' }}>
    <label><strong>Lessons under {subject}</strong></label>
    <div style={{ marginTop: '10px' }}>
      {/* Get lessons for current subject */}
      {(() => {
        const lessonsForSubject = savedLessons
          .filter((lesson) => lesson.subject === subject)
          .sort((a, b) => (a.lessonName || '').localeCompare(b.lessonName || ''));

        // Determine if all are selected
        const allSelected = lessonsForSubject.every(lesson => selectedLessonIds.includes(lesson.id));

        return (
          <>
            {/* Select All Checkbox */}
            {lessonsForSubject.length > 0 && (
              <div>
                <label>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => {
                      if (e.target.checked) {
                        const allIds = lessonsForSubject.map(lesson => lesson.id);
                        setSelectedLessonIds(allIds);
                        setSelectedLessonText(lessonsForSubject.map(l => l.text).join('\n\n'));
                        setselectedlessonName(lessonsForSubject.map(l => l.lessonName || 'Unnamed_Lesson').join(', '));
                      } else {
                        setSelectedLessonIds([]);
                        setSelectedLessonText('');
                        setselectedlessonName('');
                      }
                    }}
                  />
                  {' '}
                  Select All
                </label>
              </div>
            )}

            {/* Lesson Checkboxes */}
            {lessonsForSubject.map((lesson) => (
              <div key={lesson.id}>
                <label>
                  <input
                    type="checkbox"
                    value={lesson.id}
                    checked={selectedLessonIds.includes(lesson.id)}
                    onChange={(e) => {
                      const isChecked = e.target.checked;
                      const value = e.target.value;

                      let updated = [];
                      if (isChecked) {
                        updated = [...selectedLessonIds, value];
                      } else {
                        updated = selectedLessonIds.filter(id => id !== value);
                      }

                      setSelectedLessonIds(updated);

                      const selectedLessons = savedLessons.filter(l => updated.includes(l.id));
                      setSelectedLessonText(selectedLessons.map(l => l.text).join('\n\n'));
                      setselectedlessonName(selectedLessons.map(l => l.lessonName || 'Unnamed_Lesson').join(', '));
                    }}
                  />
                  {' '}
                  Lesson Name - {lesson.lessonName || 'No Title'}
                </label>
              </div>
            ))}

            {/* Fallback message if no lessons */}
            {lessonsForSubject.length === 0 && (
              <p style={{ color: 'gray', marginTop: '10px' }}>
                No lessons found. So the Tool will use the Selected Topics to frame the question.
              </p>
            )}
          </>
        );
      })()}
    </div>
  </div>
)}

{subject &&  (
  <div style={{ marginTop: '20px' }}>
    <label><strong>Please Choose Topics:</strong></label>
    <div style={{ marginTop: '10px' }}>
      {(() => {
        // Define subject-wise topics
        let topicOptions = [];
        if (subject === 'Maths') {
          topicOptions = [
            "Addition", "Ascending and Descending Order", "Comparison", "Division","Four Digit Addition and Subtraction",
            "Missing Numbers", "Multiplication", "Number Names",
            "Repeated Addition", "Repeated Multiplication", "Repeated Subtraction",
            "StorySums for Addition and Subtraction", "StorySums for Multiplication and Division",
            "Subtraction","Two Digit Multiplication"
          ];
        } else if (subject === 'English Language') {
          topicOptions = [
            "Adjectives", "Antonyms", "Articles a an the", "Conjunctions and but",
            "Identify Nouns", "Identify Verbs", "Jumbled Sentences",
            "Pronouns", "Singular and Plural", "Subject and Predicate", "Synonyms", "Tenses", "Vocabulary"
          ];
        } else if (subject === 'Hindi Language') {
          topicOptions = [
            "Anunasik", "Anuswar", "Counting 1 to 15", "Paryayvachi",
            "Saal ke Maheenon ke Naam", "Sangya", "Sarvnaam", "Saptah ke Dinon ke naam", "VakyaRachna",
            "VilomShabd", "Viram Sign"
          ];
        }
          else {
          topicOptions = ['Full Text of the Lesson'];
        } 

        const allSelected = topicOptions.length > 0 && topicOptions.every(topic => selectedTopics.includes(topic));

        return (
          <>
            {/* Select All */}
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedTopics(topicOptions);
                    } else {
                      setSelectedTopics([]);
                    }
                  }}
                />{' '}
                Select All
              </label>
            </div>

            {/* Individual Topic Checkboxes */}
            {topicOptions.map((t) => (
              <div key={t}>
                <label>
                  <input
                    type="checkbox"
                    value={t}
                    checked={selectedTopics.includes(t)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      const value = e.target.value;
                      if (checked) {
                        setSelectedTopics([...selectedTopics, value]);
                      } else {
                        setSelectedTopics(selectedTopics.filter(topic => topic !== value));
                      }
                    }}
                  />{' '}
                  {t}
                </label>
              </div>
            ))}
          </>
        );
      })()}
    </div>
  </div>
)}




<br></br>


<div style={{ display: 'flex', gap: '10px' }}>

<div>

  {generationsLeft > 0 ? (
    <button
      style={{
        ...aiButtonStyle,
        ...(hoveredButton === 'worksheet' && !loading ? aiButtonHoverStyle : {}),
        ...(loading ? { opacity: 0.6, cursor: 'not-allowed' } : {})
      }}
      onClick={handleGenerate}
      disabled={loading}
      onMouseEnter={() => setHoveredButton('worksheet')}
      onMouseLeave={() => setHoveredButton(null)}
    >
      {loading ? '⏳ Generating...' : '✨ Generate Eascode Format Worksheet'}
    </button>
  ) : (
    <div onMouseEnter={() => setHoveredButton('worksheet')} onMouseLeave={() => setHoveredButton(null)}>
      {/* <RazorpayButton /> */}
    </div>
  )}
</div>

<div>

  {generationsLeft > 0 && (
    <button
      style={{
        ...aiButtonStyle_school,
        ...(hoveredButton === 'School_Format' && !loading ? aiButtonHoverStyle : {}),
        ...(loading ? { opacity: 0.6, cursor: 'not-allowed' } : {})
      }}
      onClick={handleGenerate_School}
      disabled={loading}
      onMouseEnter={() => setHoveredButton('School_Format')}
      onMouseLeave={() => setHoveredButton(null)}
    >
      {loading ? '⏳ Generating in School Format...' : '✨ Generate  School Format Worksheet'}
    </button>
  ) }
</div>     

      </div>

      <p style={styles.message}>Worksheet Remaining for the last 30 days : {generationsLeft}</p>

      <p style={styles.message}>Premium End Date : {Premiumenddate.toLocaleString()}</p>

      {/*{message && <p style={styles.message}>{message}</p>}*/}

      <br></br>

      <div style={styles.filterBox}>
              <label>
                <input
                  type="checkbox"
                  checked={hideDownloaded}
                  onChange={(e) => setHideDownloaded(e.target.checked)}
                  style={{ marginRight: '1px'}}
                />
                Not happy with AI Results...Give Sample Question/Instructions for AI
              </label>
      </div>
 
      <br></br>

      {subject && hideDownloaded === true && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Instructions or Sample Question to Use</label>
              <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '4px' }}>*Please edit as per requirement</p>
              <textarea
                style={{ ...styles.input, height: '120px', resize: 'vertical' }}
                value={extraInfo}
                onChange={e => {
                  if (e.target.value.length <= 300) setExtraInfo(e.target.value);
                }}
                placeholder='Enter your sample question here for AI to frame questions accordingly...'
                
                />
              <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '4px' }}>
                {extraInfo.length}/300 characters
              </div>
            </div>
      )}

      {aiResult && (
        <>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Preview</label>
            <textarea style={styles.textarea} value={aiResult} readOnly rows={10} />
          </div>
          <div style={{ display: 'flex', gap: '10px'}}>
            <button style={styles.button} onClick={handleDownload}>Download</button>
            <button
              onClick={handleUpload}
              style={styles.button_green}
              disabled={uploading}
            >
              {uploading ? `Uploading ${progress}%` : '📤 Upload To Eascode'}
            </button>

            {uploading && (
              <div style={styles.progressBarWrapper}>
                <div style={{ ...styles.progressBar, width: `${progress}%` }} />
              </div>
            )}
         
          </div>
        </>
      )}

      {generationsLeft <= 0 && (
        <p style={{ color: 'red', textAlign: 'center' }}>
          You have reached the Monthly limit. Please Pay Now to Subscribe to Eascode Premium to unlock unlimited usage.
        </p>
      )}

      {/* Review popup */}
      {showReview && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          animation: 'fadeIn 0.3s ease-out'
        }}>
          <div style={{
            background: '#fff',
            padding: '2rem',
            borderRadius: '12px',
            animation: 'pop 0.3s ease-out'
          }}>
            <h3>Please leave a review</h3>
            <div>
              {[1,2,3,4,5].map(stars => (
                <button
                  key={stars}
                  onClick={() => {
                    setReview(stars);
                    setShowReview(false);
                    setReviewPromise(true);
                    //alert(internal_file_identifier);
                    update_downloaded_ai_file(stars,internal_file_identifier);

                    console.log(`Thanks for your ${stars}-star review!`);
                  }}
                  style={{ fontSize: '2rem', margin: '5px', cursor: 'pointer' }}
                >
                  {"⭐".repeat(stars)}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setShowReview(false);
                setReviewPromise(true);
                //alert(internal_file_identifier);
                update_downloaded_ai_file(0,internal_file_identifier);
                console.log("User skipped review.");
              }}
              style={{ marginTop: '1rem', padding: '0.6rem 1.2rem' }}
            >
              Skip
            </button>
          </div>
        </div>
      )}


      <footer style={styles.footer}>
        <p style={styles.footerText}>© 2025 Eascode All Rights Reserved.</p>
      </footer>
    </div>
    </>
  );
}

const styles = {
  card: {
    maxWidth: '500px',
    margin: '2rem auto',
    padding: '2rem',
    borderRadius: '12px',
    backgroundColor: '#fff',
    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
    fontFamily: 'Segoe UI, sans-serif',
  },
  heading: {
    textAlign: 'center',
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#333',
    marginBottom: '1rem',
  },
  inputGroup: {
    marginBottom: '1.2rem',
  },
  label: {
    fontWeight: '600',
    color: '#333',
    marginBottom: '0.5rem',
    display: 'block',
  },
  input: {
    width: '100%',
    padding: '0.6rem 0.9rem',
    border: '1px solid #ccc',
    borderRadius: '8px',
    fontSize: '1rem',
  },
  textarea: {
    width: '100%',
    padding: '0.8rem',
    fontSize: '1rem',
    borderRadius: '8px',
    border: '1px solid #ccc',
  },
  button: {
    width: '100%',
    padding: '0.9rem',
    backgroundColor: '#4A90E2',
    color: '#fff',
    fontSize: '1.1rem',
    fontWeight: '600',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    marginBottom: '1rem'
  },
      button_green: {
    width: '100%',
    padding: '0.9rem',
    backgroundColor: '#0c9a2dff',
    color: '#fff',
    fontSize: '1.1rem',
    fontWeight: '600',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    marginBottom: '1rem'
  },
  message: {
    textAlign: 'center',
    color: '#4CAF50',
    fontWeight: '500'
  },
  footer: {
    marginTop: '2rem',
    padding: '1rem',
    backgroundColor: '#333',
    textAlign: 'center',
  },
  footerText: {
    color: '#fff',
    fontSize: '0.9rem',
  },
  linkButton: {
  marginTop: '8px',
  padding: '0.6rem',
  fontSize: '0.95rem',
  color: '#4A90E2',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  textDecoration: 'underline'
},
  loadingOverlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(242, 237, 237, 0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#007bff',
    zIndex: 9999,
  },

  // ⭐ Review overlay
  reviewOverlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10000,
    animation: 'fadeIn 0.3s ease-out',
  },
  reviewBox: {
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    textAlign: 'center',
    animation: 'pop 0.3s ease-out',
  },
  starButton: {
    fontSize: '2rem',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    margin: '0 5px',
    transition: 'transform 0.2s',
  },
  skipButton: {
    marginTop: '1rem',
    padding: '0.6rem 1.2rem',
    backgroundColor: '#ccc',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  /* 🔹 Keyframes */
  '@global': {
    '@keyframes fadeIn': {
      from: { opacity: 0 },
      to: { opacity: 1 },
    },
    '@keyframes pop': {
      '0%': { transform: 'scale(0.9)', opacity: 0 },
      '100%': { transform: 'scale(1)', opacity: 1 },
    },
  },

};

const dropdownStyle = {
  width: '100%',
  padding: '10px',
  borderRadius: '6px',
  border: '1px solid #ccc',
  marginTop: '5px'
};

const aiButtonStyle = {
  background: 'linear-gradient(to right, #6a11cb, #2575fc)', // Purple to blue gradient
  border: 'none',
  color: 'white',
  padding: '10px 20px',
  fontSize: '16px',
  fontWeight: 'bold',
  borderRadius: '12px',
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
  transition: 'transform 0.2s, box-shadow 0.2s',
};

const aiButtonStyle_school = {
  background: 'linear-gradient(to right, #11cbafff, #25fca2ff)', // Purple to blue gradient
  border: 'none',
  color: 'white',
  padding: '10px 20px',
  fontSize: '16px',
  fontWeight: 'bold',
  borderRadius: '12px',
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
  transition: 'transform 0.2s, box-shadow 0.2s',
};

const aiButtonHoverStyle = {
  transform: 'scale(1.05)',
  boxShadow: '0 6px 16px rgba(0, 0, 0, 0.3)',
};



export default Eascode_Agent_Lesson;
