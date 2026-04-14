'use client';

interface OptionInputProps {
  index: number;
  value: string;
  onChange: (index: number, text: string) => void;
  onRemove: (index: number) => void;
  canRemove: boolean;
}

export default function OptionInput({ index, value, onChange, onRemove, canRemove }: OptionInputProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-gray-500 w-6">{index + 1}.</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(index, e.target.value)}
        placeholder={`Option ${index + 1}`}
        maxLength={200}
        required
        className="input flex-1"
      />
      {canRemove && (
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="rounded p-1 text-gray-400 hover:text-red-500"
          aria-label={`Remove option ${index + 1}`}
        >
          ✕
        </button>
      )}
    </div>
  );
}
