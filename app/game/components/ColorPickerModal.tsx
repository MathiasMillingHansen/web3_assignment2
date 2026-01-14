import { Color } from '@/src/model/card';
import styles from '../page.module.css';

interface ColorPickerModalProps {
  wildCardIndex: number | null;
  onColorSelect: (color: Color) => void;
  onCancel: () => void;
}

export default function ColorPickerModal({
  wildCardIndex,
  onColorSelect,
  onCancel,
}: ColorPickerModalProps) {
  if (wildCardIndex === null) {
    return null;
  }

  return (
    <div className={styles.color_picker_overlay}>
      <div className={styles.color_picker}>
        <h3>Choose a Color:</h3>
        <div className={styles.color_buttons}>
          {(['RED', 'YELLOW', 'GREEN', 'BLUE'] as Color[]).map(color => (
            <button
              key={color}
              onClick={() => onColorSelect(color)}
              className={styles.color_button}
              style={{ backgroundColor: color.toLowerCase() }}
            >
              {color}
            </button>
          ))}
        </div>
        <button
          onClick={onCancel}
          className={styles.cancel_button}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
