import React from 'react';

const SlotGrid = ({ slots }) => {
  return (
    <div className="slot-grid-container">
      {slots.map((slot) => (
        <div 
          key={slot.id} 
          className={`parking-slot status-${slot.status}`}
        >
          <div className="status-indicator"></div>
          <span className="slot-number">{slot.slot_number}</span>
          <span className="slot-type">{slot.slot_type}</span>
          <span className="slot-type" style={{marginTop: '5px', display: 'block'}}>
            ₹{slot.hourly_rate}/hr
          </span>
        </div>
      ))}
    </div>
  );
};

export default SlotGrid;
