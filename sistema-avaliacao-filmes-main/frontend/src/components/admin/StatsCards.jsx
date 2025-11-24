export default function StatsCards({ stats }) {
  if (!stats) return null;

  const statCards = [
    {
      title: "Total de Usuários",
      value: stats.users.total,
      icon: "👤",
      color: "bg-blue-600",
      description: `${stats.users.admins} administradores`
    },
    {
      title: "Avaliações",
      value: stats.ratings.total,
      icon: "⭐",
      color: "bg-green-600",
      description: `Média: ${stats.ratings.average_rating}/5`
    },
    {
      title: "Comentários",
      value: stats.ratings.with_comments,
      icon: "💬",
      color: "bg-purple-600",
      description: `${stats.ratings.percentage_with_comments}% das avaliações`
    },
    {
      title: "Usuários Comuns",
      value: stats.users.common_users,
      icon: "👥",
      color: "bg-orange-600",
      description: `${Math.round((stats.users.common_users / stats.users.total) * 100)}% do total`
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat, index) => (
        <div
          key={index}
          className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-gray-600 transition duration-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">{stat.title}</p>
              <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
              <p className="text-gray-500 text-xs mt-2">{stat.description}</p>
            </div>
            <div className={`${stat.color} p-3 rounded-full`}>
              <span className="text-xl">{stat.icon}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}