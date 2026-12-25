import ReaderControls from '../ReaderControls';

export default function ReaderControlsExample() {
  return (
    <ReaderControls
      onTocClick={() => console.log('TOC clicked')}
      onSearchClick={() => console.log('Search clicked')}
      onBookmarkClick={() => console.log('Bookmark clicked')}
      onSettingsClick={() => console.log('Settings clicked')}
    />
  );
}
