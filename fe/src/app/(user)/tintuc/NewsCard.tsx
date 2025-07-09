import Link from 'next/link';

type Props = {
  tin: M_tintuc;
};

export default function NewsCard({ tin }: Props) {
  return (
    <Link
      href={`/tintuc/${tin._id}`}
      className="flex items-center gap-4 bg-white rounded-xl shadow px-4 py-2 hover:shadow-lg transition"
    >
      <img
        src={`${process.env.NEXT_PUBLIC_API_URL}/${tin.image}`}
        alt={tin.title}
        className="w-24 h-24 object-cover rounded-lg"
      />
      <h3 className="mb-5">{tin.title}</h3>
    </Link>
  );
}
