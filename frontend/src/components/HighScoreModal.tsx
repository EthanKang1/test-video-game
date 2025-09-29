import React, { useState, useEffect } from 'react';

interface Score {
  id: number;
  playerName: string;
  score: number;
  timestamp: string;
}

interface HighScoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentScore?: number;
  onScoreSubmitted?: () => void;
}

const HighScoreModal: React.FC<HighScoreModalProps> = ({
  isOpen,
  onClose,
  currentScore,
  onScoreSubmitted,
}) => {
  const [scores, setScores] = useState<Score[]>([]);
  const [playerName, setPlayerName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load high scores when modal opens
  useEffect(() => {
    if (isOpen) {
      loadHighScores();
      // Show name input if there's a current score to submit
      if (currentScore !== undefined && currentScore > 0) {
        setShowNameInput(true);
      }
    }
  }, [isOpen, currentScore]);

  const loadHighScores = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:3001/api/scores');
      if (!response.ok) {
        throw new Error('Failed to fetch scores');
      }
      const data = await response.json();
      setScores(data);
    } catch (err) {
      setError('Failed to load high scores. Make sure the backend server is running.');
      console.error('Error loading scores:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const submitScore = async () => {
    if (!playerName.trim() || currentScore === undefined) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:3001/api/scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          playerName: playerName.trim(),
          score: currentScore,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit score');
      }

      // Reload scores and hide name input
      await loadHighScores();
      setShowNameInput(false);
      setPlayerName('');
      
      if (onScoreSubmitted) {
        onScoreSubmitted();
      }
    } catch (err) {
      setError('Failed to submit score. Please try again.');
      console.error('Error submitting score:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      submitScore();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>High Scores</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        {showNameInput && (
          <div className="name-input-section">
            <h3>Great score! Enter your name:</h3>
            <p>Your Score: {currentScore}</p>
            <div className="name-input-form">
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter your name"
                maxLength={20}
                autoFocus
                disabled={isSubmitting}
              />
              <button 
                onClick={submitScore} 
                disabled={!playerName.trim() || isSubmitting}
                className="submit-button"
              >
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        )}

        <div className="scores-section">
          {error && <div className="error-message">{error}</div>}
          
          {isLoading ? (
            <div className="loading">Loading scores...</div>
          ) : (
            <>
              <h3>Top 10 Scores</h3>
              {scores.length === 0 ? (
                <p>No scores yet. Be the first!</p>
              ) : (
                <div className="scores-list">
                  {scores.map((score, index) => (
                    <div key={score.id} className="score-item">
                      <span className="rank">#{index + 1}</span>
                      <span className="name">{score.playerName}</span>
                      <span className="score">{score.score}</span>
                      <span className="date">
                        {new Date(score.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="close-modal-button">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default HighScoreModal;
