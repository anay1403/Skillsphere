import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { fetchGigById, addTask, markTaskDone, verifyTask, deleteTask, uploadTaskFile } from '../../features/gigs/gigAPI';

const ProgressTracker = () => {
  const { gigId } = useParams();
  const { user } = useSelector((state) => state.auth);
  const [gig, setGig] = useState(null);
  const [newTask, setNewTask] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [expandedLog, setExpandedLog] = useState(null);

  useEffect(() => {
    fetchGigById(gigId)
      .then(setGig)
      .finally(() => setIsLoading(false));
  }, [gigId]);

  if (isLoading || !gig) return <p className="text-gray-500 text-sm">Loading...</p>;

  const isClient = (gig.client?._id || gig.client) === user._id;
  const isFreelancer = (gig.assignedFreelancer?._id || gig.assignedFreelancer) === user._id;

  const total = gig.tasks?.length || 0;
  const verified = gig.tasks?.filter((t) => t.isVerified).length || 0;
  const percent = total > 0 ? Math.round((verified / total) * 100) : 0;

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    const updated = await addTask(gigId, newTask.trim(), newDeadline || null);
    setGig(updated);
    setNewTask('');
    setNewDeadline('');
  };

  const handleMarkDone = async (taskId) => {
    const updated = await markTaskDone(gigId, taskId);
    setGig(updated);
  };

  const handleVerify = async (taskId) => {
    const updated = await verifyTask(gigId, taskId);
    setGig(updated);
  };

  const handleDelete = async (taskId) => {
    const updated = await deleteTask(gigId, taskId);
    setGig(updated);
  };

  const handleFileUpload = async (taskId, file) => {
    if (!file) return;
    const updated = await uploadTaskFile(gigId, taskId, file);
    setGig(updated);
  };

  const getDeadlineBadge = (deadline, isDone) => {
    if (!deadline) return null;
    const due = new Date(deadline);
    const now = new Date();
    const isOverdue = due < now && !isDone;
    const label = due.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

    return (
      <span
        className={`text-[10px] px-2 py-0.5 rounded-full ${
          isOverdue ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-500'
        }`}
      >
        {isOverdue ? `Overdue · ${label}` : `Due ${label}`}
      </span>
    );
  };

  return (
    <div className="max-w-2xl">
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">{gig.title}</h2>
      <p className="text-gray-500 text-sm mb-6">Progress Tracker</p>

      <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm mb-6">
        <div className="flex justify-between items-center mb-2">
          <p className="text-sm font-medium text-[#0B1F3A]">Verified Progress</p>
          <p className="text-sm text-gray-500">{percent}% ({verified}/{total} verified)</p>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2.5">
          <div className="bg-[#C9A24B] h-2.5 rounded-full transition-all" style={{ width: `${percent}%` }}></div>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
        <h3 className="font-heading text-lg text-[#0B1F3A] mb-4">Tasks</h3>

        <div className="space-y-3 mb-5">
          {gig.tasks?.map((task) => (
            <div key={task._id} className="border-b border-gray-50 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className={`text-sm ${task.isVerified ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                    {task.title}
                  </p>
                  <div className="flex gap-2 mt-1 flex-wrap items-center">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${task.isDone ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                      {task.isDone ? 'Marked Done' : 'In Progress'}
                    </span>
                    {task.isVerified && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-50 text-green-700">
                        ✓ Verified
                      </span>
                    )}
                    {getDeadlineBadge(task.deadline, task.isDone)}
                    {task.fileUrl && (
                      
                      <a  href={task.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 underline"
                      >
                        📎 View File
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {isFreelancer && !task.isVerified && (
                    <label className="text-xs text-gray-500 cursor-pointer">
                      📎
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => handleFileUpload(task._id, e.target.files[0])}
                      />
                    </label>
                  )}

                  {isFreelancer && (
                    <label className="flex items-center gap-1.5 text-xs text-gray-500">
                      <input
                        type="checkbox"
                        checked={task.isDone}
                        onChange={() => handleMarkDone(task._id)}
                        disabled={task.isVerified}
                        className="w-4 h-4 accent-[#0B1F3A]"
                      />
                      Done
                    </label>
                  )}

                  {isClient && (
                    <label className={`flex items-center gap-1.5 text-xs ${task.isDone ? 'text-gray-500' : 'text-gray-300'}`}>
                      <input
                        type="checkbox"
                        checked={task.isVerified}
                        onChange={() => handleVerify(task._id)}
                        disabled={!task.isDone}
                        className="w-4 h-4 accent-[#C9A24B]"
                      />
                      Verify
                    </label>
                  )}

                  {isClient && (
                    <button onClick={() => handleDelete(task._id)} className="text-xs text-red-500 hover:underline">
                      Remove
                    </button>
                  )}

                  <button
                    onClick={() => setExpandedLog(expandedLog === task._id ? null : task._id)}
                    className="text-xs text-gray-400 hover:underline"
                  >
                    {expandedLog === task._id ? 'Hide log' : 'Log'}
                  </button>
                </div>
              </div>

              {expandedLog === task._id && (
                <div className="mt-3 ml-1 border-l-2 border-gray-100 pl-3 space-y-1.5">
                  {task.progressLog?.length > 0 ? (
                    task.progressLog.map((entry, i) => (
                      <p key={i} className="text-[11px] text-gray-400">
                        {entry.action} · {new Date(entry.timestamp).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    ))
                  ) : (
                    <p className="text-[11px] text-gray-300">No activity yet.</p>
                  )}
                </div>
              )}
            </div>
          ))}
          {total === 0 && <p className="text-gray-400 text-sm">No tasks added yet.</p>}
        </div>

        {isClient && (
          <form onSubmit={handleAddTask} className="flex gap-2 flex-wrap">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add a new task..."
              className="flex-1 border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            />
            <input
              type="date"
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            />
            <button
              type="submit"
              className="bg-[#0B1F3A] text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-[#132B4D] transition"
            >
              Add
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProgressTracker;