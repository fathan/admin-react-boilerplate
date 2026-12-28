import React from 'react';
import PageList from '@/pages/cms/Pages/List';
import AppEditor from '@/components/shared/organisms/AppEditor';

const Pages = () => {
  const [isEditing, setIsEditing] = React.useState(false);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Pages</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your website content</p>
        </div>
        <button
          onClick={() => setIsEditing(true)}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          Create New Page
        </button>
      </div>

      {isEditing ? <AppEditor /> : <PageList />}
    </div>
  );
};

export default Pages;