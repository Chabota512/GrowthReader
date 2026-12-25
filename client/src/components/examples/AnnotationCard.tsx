import AnnotationCard from '../AnnotationCard';

export default function AnnotationCardExample() {
  return (
    <div className="p-4 space-y-4">
      <AnnotationCard
        id="1"
        type="highlight"
        text="Whatever the mind can conceive and believe, it can achieve."
        chapter="Chapter 1: Thoughts Are Things"
        onEdit={(id) => console.log('Edit', id)}
        onDelete={(id) => console.log('Delete', id)}
      />
      <AnnotationCard
        id="2"
        type="note"
        text="Desire backed by faith knows no such word as impossible."
        note="This really resonates with my current goals. Need to work on building unwavering faith."
        chapter="Chapter 2: Desire"
        color="bg-green-200/40"
        onEdit={(id) => console.log('Edit', id)}
        onDelete={(id) => console.log('Delete', id)}
      />
    </div>
  );
}
