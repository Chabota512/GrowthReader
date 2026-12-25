import ContinueReadingCard from '../ContinueReadingCard';

export default function ContinueReadingCardExample() {
  return (
    <ContinueReadingCard
      bookTitle="Think and Grow Rich"
      lastChapter="Chapter 3: Faith"
      progress={42}
      onContinue={() => console.log('Continue reading clicked')}
    />
  );
}
