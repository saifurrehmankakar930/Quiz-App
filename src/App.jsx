import axios from 'axios';
import React, { useEffect, useRef, useState } from 'react';
import './App.css'; // Agar koi custom CSS ho

const App = () => {
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState(false);
  const [marks, setMarks] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const input = useRef([]);

  // Shuffle array function
  function shuffleArray(array) {
    return [...array].sort(() => Math.random() - 0.5);
  }

  // Fetch questions on component mount
  useEffect(() => {
    axios('https://the-trivia-api.com/v2/questions')
      .then(res => {
        console.log(res.data);
        setQuestion(res.data);
      })
      .catch((err) => {
        console.log(err);
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Handle option selection
  const handleOptionSelect = (e, value, index) => {
    setSelectedOption(value);
    // Clear all other selections
    input.current.forEach((input, i) => {
      if (input && i !== index) {
        input.checked = false;
      }
    });
  };

  // Next question function
  const nextQuestion = () => {
    const selectedInput = input.current.find(item => item && item.checked);
    
    if (!selectedInput) {
      alert('Please select an option!');
      return;
    }

    const selectedValue = selectedInput.value;
    const correctAnswer = question[index].correctAnswer;
    
    // Check if answer is correct
    if (correctAnswer === selectedValue) {
      setMarks(prevMarks => prevMarks + 10);
      setIsCorrect(true);
    } else {
      setIsCorrect(false);
    }

    // Show feedback
    setShowFeedback(true);

    // Move to next question after delay
    setTimeout(() => {
      if (index < 9) {
        setIndex(index + 1);
        setSelectedOption(null);
        setShowFeedback(false);
        // Reset radio buttons
        input.current = [];
      } else {
        setResult(true);
      }
    }, 1500);
  };

  // Restart quiz
  const restartQuiz = () => {
    setIndex(0);
    setMarks(0);
    setResult(false);
    setSelectedOption(null);
    setShowFeedback(false);
    input.current = [];
    
    // Fetch new questions
    setLoading(true);
    axios('https://the-trivia-api.com/v2/questions')
      .then(res => {
        setQuestion(res.data);
      })
      .catch((err) => {
        console.log(err);
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600 mb-2">
            Quiz App
          </h1>
          <div className="inline-block bg-white rounded-full px-6 py-2 shadow-md">
            <span className="text-lg font-semibold text-gray-700">Score: </span>
            <span className="text-2xl font-bold text-indigo-600">{marks}</span>
            <span className="text-gray-500">/100</span>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600 mb-4"></div>
            <h2 className="text-xl text-gray-600 animate-pulse">Loading questions...</h2>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-6 rounded-lg shadow-md" role="alert">
            <div className="flex items-center mb-3">
              <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="font-bold">Error!</span>
            </div>
            <p>Failed to load questions. Please try again later.</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Result Screen */}
        {result && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center transform transition-all animate-fadeIn">
            <div className="mb-6">
              <svg className="w-24 h-24 mx-auto text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Quiz Completed!</h2>
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6 rounded-lg mb-6">
              <p className="text-lg mb-2">Your Final Score</p>
              <p className="text-5xl font-bold">{marks} / 100</p>
            </div>
            <div className="space-y-2 mb-8">
              <p className="text-gray-600">
                {marks >= 80 ? '🏆 Excellent! You are a quiz master!' :
                 marks >= 60 ? '👏 Good job! Keep learning!' :
                 marks >= 40 ? '👍 Nice try! Practice more!' :
                 '💪 Keep practicing! You\'ll do better next time!'}
              </p>
              <p className="text-sm text-gray-500">You answered {marks/10} out of 10 questions correctly</p>
            </div>
            <button 
              onClick={restartQuiz}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-full transition-all transform hover:scale-105 shadow-lg"
            >
              Play Again
            </button>
          </div>
        )}

        {/* Question Screen */}
        {question && !result && !loading && !error && (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden transform transition-all animate-slideUp">
            {/* Progress Bar */}
            <div className="bg-gray-200 h-2">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 transition-all duration-500"
                style={{ width: `${((index + 1) / 10) * 100}%` }}
              ></div>
            </div>

            {/* Question Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
              <div className="flex justify-between items-center text-white">
                <span className="text-sm font-medium">Question {index + 1}/10</span>
                <span className="text-sm font-medium">Score: {marks}</span>
              </div>
            </div>

            {/* Question Body */}
            <div className="p-6 md:p-8">
              <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-6">
                {question[index].question.text}
              </h2>

              {/* Options */}
              <div className="space-y-3 mb-8">
                {shuffleArray([...question[index].incorrectAnswers, question[index].correctAnswer]).map((item, idx) => {
                  const isSelected = selectedOption === item;
                  const isCorrectAnswer = item === question[index].correctAnswer;
                  
                  let optionClass = "w-full p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 flex items-center";
                  
                  if (showFeedback) {
                    if (isCorrectAnswer) {
                      optionClass += " bg-green-100 border-green-500 text-green-700";
                    } else if (isSelected && !isCorrectAnswer) {
                      optionClass += " bg-red-100 border-red-500 text-red-700";
                    } else {
                      optionClass += " border-gray-200 opacity-50";
                    }
                  } else {
                    optionClass += isSelected 
                      ? " border-indigo-500 bg-indigo-50 shadow-md" 
                      : " border-gray-200 hover:border-indigo-300 hover:bg-gray-50";
                  }

                  return (
                    <label 
                      key={`option-${idx}`} 
                      className={optionClass}
                    >
                      <input
                        type="radio"
                        name="question"
                        value={item}
                        className="hidden"
                        ref={el => input.current[idx] = el}
                        onChange={(e) => handleOptionSelect(e, item, idx)}
                        disabled={showFeedback}
                      />
                      <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                        isSelected 
                          ? 'border-indigo-500 bg-indigo-500' 
                          : showFeedback && isCorrectAnswer
                            ? 'border-green-500 bg-green-500'
                            : showFeedback && isSelected && !isCorrectAnswer
                              ? 'border-red-500 bg-red-500'
                              : 'border-gray-300'
                      }`}>
                        {isSelected && !showFeedback && (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )}
                      </div>
                      <span className="flex-1">{item}</span>
                      {showFeedback && isCorrectAnswer && (
                        <svg className="w-6 h-6 text-green-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      {showFeedback && isSelected && !isCorrectAnswer && (
                        <svg className="w-6 h-6 text-red-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                    </label>
                  );
                })}
              </div>

              {/* Next Button */}
              <div className="flex justify-end">
                <button
                  onClick={nextQuestion}
                  disabled={showFeedback}
                  className={`px-6 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 ${
                    showFeedback
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg'
                  }`}
                >
                  {index === 9 ? 'Finish Quiz' : 'Next Question'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;