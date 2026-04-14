interface VoteConfirmationProps {
  optionText: string;
}

export default function VoteConfirmation({ optionText }: VoteConfirmationProps) {
  return (
    <div className="rounded-md bg-green-50 p-4 text-green-700">
      <p className="font-medium">Vote recorded!</p>
      <p className="mt-1 text-sm">You voted for: {optionText}</p>
    </div>
  );
}
