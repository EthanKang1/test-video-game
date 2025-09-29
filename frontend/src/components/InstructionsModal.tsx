import React from 'react';
import '../App.css'; // Assuming modal styles are in App.css

interface InstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const InstructionsModal: React.FC<InstructionsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>How to Play</h2>
          <button className="close-button" onClick={onClose}>
            &times;
          </button>
        </div>
        <div className="instructions-content">
          <h4>Game Rules:</h4>
          <p>• Click on empty gray hexes to place tiles from your queue.</p>
          <p>• Each tile influences ALL adjacent hexes with specific property bonuses.</p>
          <p>• Build strategic combinations for powerful synergies!</p>
          <p>• Score = Total Ecology + Population across all hexes (Pollution doesn't add to score).</p>
          <p>• Plan carefully - your current and next tiles are always visible.</p>
          
          <h4>Tile Types & Effects:</h4>
          <p>🌱 **Grass Field:** +2 Ecology to all neighbors. Simple but reliable.</p>
          <p>🌲 **Forest:** +5 Ecology, -3 Pollution to all neighbors. Great for cleanup!</p>
          <p>🚜 **Farm:** +8 Ecology to all neighbors. Gets +5 bonus when near Lake!</p>
          <p>🏠 **House:** +2 Population, +1 Pollution to all neighbors. Enhanced when near Farm.</p>
          <p>⛰️ **Mountain:** -5 Ecology to all neighbors, but reduces House pollution by 2.</p>
          <p>🌊 **Lake:** +7 Ecology to all neighbors. Perfect for Farm synergy!</p>

          <h4>Key Strategies:</h4>
          <p>• **Farm + Lake = +13 Ecology!** The strongest combination in the game.</p>
          <p>• **Use Forests** to clean up pollution from Houses while adding ecology.</p>
          <p>• **Strategic Mountains** can neutralize House pollution completely.</p>
          <p>• **Central placement** maximizes adjacency bonuses to multiple tiles.</p>
        </div>
      </div>
    </div>
  );
};

export default InstructionsModal;
