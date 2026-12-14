import { useState, useEffect, useCallback } from 'react';
import StatCard from '../components/StatCard';
import { getLoggedInUser } from '../services/dataService';
import { fetchMentorInterns } from '../services/userService';
import { fetchMentorProgress } from '../services/progressService';
import { 
  Users, 
  Search, 
  ChevronLeft, 
  ChevronRight
} from 'lucide-react';

const MyInterns = () => {
  const [allInterns, setAllInterns] = useState([]);
  const [progressData, setProgressData] = useState({ totalTasks: 0, completedTasks: 0, pendingTasks: 0, progress: 0, internProgress: [] });
  const [loading, setLoading] = useState(true);
  const [internSearch, setInternSearch] = useState('');
  const [internPage, setInternPage] = useState(1);
  const itemsPerPage = 5;

  const loggedInUser = getLoggedInUser() || {};
  const currentMentorId = loggedInUser.id || loggedInUser._id;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [internsRes, progressRes] = await Promise.all([
        fetchMentorInterns(),
        fetchMentorProgress(currentMentorId),
      ]);
      
      const mentorInterns = internsRes.data.interns || [];
      const parsedInterns = mentorInterns.map(item => ({
        ...(item.intern || item),
        projectName: item.projectName,
        progress: item.progress,
        assignmentId: item.assignmentId
      }));
      setAllInterns(parsedInterns);
      setProgressData(progressRes.data || { totalTasks: 0, completedTasks: 0, pendingTasks: 0, progress: 0, internProgress: [] });
    } catch (error) {
      console.error('Failed to load interns data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentMentorId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const myAssignments = allInterns.map(i => ({
    _id: i.assignmentId,
    mentorId: currentMentorId,
    internId: i._id || i.id,
    projectName: i.projectName,
    project: i.project || i.projectName,
    status: 'Active'
  }));

  const myInterns = allInterns;

  const getProgressColor = (p) => p >= 75 ? '#10b981' : p >= 50 ? '#f59e0b' : '#ef4444';

  const filteredInterns = myInterns.filter(i => 
    i.name.toLowerCase().includes(internSearch.toLowerCase()) ||
    i.email.toLowerCase().includes(internSearch.toLowerCase())
  );
  const paginatedInterns = filteredInterns.slice((internPage - 1) * itemsPerPage, internPage * itemsPerPage);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '15px' }}>Loading interns...</p>
      </div>
    );
  }

  return (
    <>
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">My Interns</h1>
          <p className="dashboard-subtitle">Monitor and review your assigned team members</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard icon={Users} label="My Team Size" value={myInterns.length} color="#8B5CF6" />
      </section>

      <section className="data-section" style={{ marginTop: '20px' }}>
        <div className="table-toolbar">
          <h2 className="section-title">Assigned Interns</h2>
          <div className="search-input-wrapper">
            <Search className="input-icon" size={16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search interns..."
              value={internSearch}
              onChange={(e) => { setInternSearch(e.target.value); setInternPage(1); }}
            />
          </div>
        </div>

        {filteredInterns.length === 0 ? (
          <div className="empty-state">
            <Users className="empty-state-icon" size={38} />
            <p className="empty-state-text">No assigned interns matched your search query.</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Intern Name</th>
                    <th>Project</th>
                    <th>Progress Completion</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedInterns.map((intern) => {
                    const internIdVal = intern._id || intern.id;
                    const assignment = myAssignments.find(a => {
                      const aInternId = a.internId?._id || a.internId || a.intern;
                      return String(aInternId) === String(internIdVal);
                    });
                    const internProg = progressData.internProgress.find(ip => String(ip.internId) === String(internIdVal)) || { progress: 0 };
                    return (
                      <tr key={internIdVal}>
                        <td>
                          <div className="table-user">
                            <div className="table-avatar intern-avatar">{intern.name.charAt(0)}</div>
                            <div>
                              <span className="user-name">{intern.name}</span>
                              <span className="user-email">{intern.email}</span>
                            </div>
                          </div>
                        </td>
                        <td><span className="project-tag">{intern.project || (assignment ? assignment.projectName || assignment.project : '—')}</span></td>
                        <td>
                          <div className="progress-cell">
                            <div className="progress-bar-bg">
                              <div className="progress-bar-fill" style={{ width: `${internProg.progress}%`, background: getProgressColor(internProg.progress) }}></div>
                            </div>
                            <span className="progress-text">{internProg.progress}%</span>
                          </div>
                        </td>
                        <td><span className="status-badge status-active">Active</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="pagination-controls" style={{ marginTop: '20px', justifyContent: 'flex-end' }}>
              <button className="pagination-btn" onClick={() => setInternPage(p => Math.max(1, p - 1))} disabled={internPage === 1}>
                <ChevronLeft size={16} />
              </button>
              <span>Page {internPage} of {Math.ceil(filteredInterns.length / itemsPerPage)}</span>
              <button className="pagination-btn" onClick={() => setInternPage(p => Math.min(Math.ceil(filteredInterns.length / itemsPerPage), p + 1))} disabled={internPage >= Math.ceil(filteredInterns.length / itemsPerPage)}>
                <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </section>
    </>
  );
};

export default MyInterns;
