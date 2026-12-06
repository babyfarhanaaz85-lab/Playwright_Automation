import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSession, signOut } from '../auth';
import { Note, notesApi, UnauthorizedError } from '../api';

type Editing = { mode: 'add' } | { mode: 'edit'; note: Note } | null;

export default function NotesPage() {
  const navigate = useNavigate();
  const email = getSession()?.email ?? '';
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Editing>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleError(err: unknown, fallback: string) {
    if (err instanceof UnauthorizedError) {
      navigate('/login', { replace: true });
      return;
    }
    setError(fallback);
  }

  useEffect(() => {
    notesApi
      .list()
      .then(setNotes)
      .catch((err) => handleError(err, 'Could not load your notes. Please try again.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q));
  }, [notes, search]);

  function openAdd() {
    setEditing({ mode: 'add' });
    setTitle('');
    setBody('');
    setFormError('');
  }

  function openEdit(note: Note) {
    setEditing({ mode: 'edit', note });
    setTitle(note.title);
    setBody(note.body);
    setFormError('');
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Title is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editing?.mode === 'edit') {
        const updated = await notesApi.update(editing.note.id, { title, body });
        setNotes((list) => list.map((n) => (n.id === updated.id ? updated : n)));
      } else {
        const created = await notesApi.create({ title, body });
        setNotes((list) => [created, ...list]);
      }
      setEditing(null);
    } catch (err) {
      handleError(err, 'Could not save the note. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(note: Note) {
    setError('');
    try {
      await notesApi.remove(note.id);
      setNotes((list) => list.filter((n) => n.id !== note.id));
    } catch (err) {
      handleError(err, 'Could not delete the note. Please try again.');
    }
  }

  function onSignOut() {
    signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="notes-page">
      <header className="topbar">
        <h1>My Notes</h1>
        <div className="user">
          <span data-testid="user-email">{email}</span>
          <button type="button" className="secondary" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </header>

      <main>
        <div className="toolbar">
          <label htmlFor="search" className="visually-hidden">
            Search notes
          </label>
          <input
            id="search"
            type="search"
            placeholder="Search notes"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="button" data-testid="add-note-button" onClick={openAdd}>
            Add note
          </button>
        </div>

        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}

        {editing && (
          <form className="note-form" onSubmit={onSave} aria-label={editing.mode === 'add' ? 'New note' : 'Edit note'}>
            <label htmlFor="note-title">Title</label>
            <input id="note-title" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} />
            <label htmlFor="note-body">Note</label>
            <textarea id="note-body" rows={4} value={body} maxLength={2000} onChange={(e) => setBody(e.target.value)} />
            {formError && (
              <p className="error" data-testid="form-error">
                {formError}
              </p>
            )}
            <div className="form-actions">
              <button type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button type="button" className="secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p data-testid="loading">Loading notes…</p>
        ) : (
          <>
            <p data-testid="notes-count" className="count">
              {visible.length} {visible.length === 1 ? 'note' : 'notes'}
            </p>
            {visible.length === 0 ? (
              <p data-testid="empty-state" className="empty">
                {notes.length === 0 ? 'No notes yet. Add your first note.' : 'No notes match your search.'}
              </p>
            ) : (
              <ul data-testid="notes-list" aria-label="Notes" className="notes">
                {visible.map((note) => (
                  <li key={note.id} data-testid="note-item">
                    <h2>{note.title}</h2>
                    {note.body && <p>{note.body}</p>}
                    <div className="note-actions">
                      <button type="button" className="secondary" aria-label={`Edit ${note.title}`} onClick={() => openEdit(note)}>
                        Edit
                      </button>
                      <button type="button" className="danger" aria-label={`Delete ${note.title}`} onClick={() => onDelete(note)}>
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </div>
  );
}
