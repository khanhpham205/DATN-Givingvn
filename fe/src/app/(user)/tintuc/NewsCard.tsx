import Link from 'next/link';
type Props = {
  tin: M_tintuc;
};

export default function NewsCard({ tin }: Props) {
  return (
    <Link href={`/tintuc/${tin._id}`} className="bg-white rounded-xl shadow px-2 py-2">
      <img src={`http://localhost:9000/images/${tin.image}`} alt={tin.title} className="w-full rounded-xl mb-4" />
      <h2 className="text-lg font-bold text-gray-800 mb-2">{tin.title}</h2>
      <p className="text-gray-600 text-sm">{tin.content}</p>
    
    </Link>
  );
}
