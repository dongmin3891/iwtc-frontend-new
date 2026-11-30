import PlayGame from './PlayGame';

export default async function PlayGamePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return <PlayGame id={id} />;
}
