import css from "./App.module.css";
import NoteList from "../../components/NoteList/NoteList";
import SearchBox from "../SearchBox/SearchBox";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { fetchNotes } from "../../services/noteService";
import { useState } from "react";
import Pagination from "../Pagination/Pagination";
import Modal from "../Modal/Modal";
import NoteForm from "../NoteForm/NoteForm";
import { useDebouncedCallback } from "use-debounce";

function App() {
  const [page, setPage] = useState(1);
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isSuccess } = useQuery({
    queryKey: ["notes", page, searchValue],
    queryFn: () => fetchNotes(page, searchValue),
    placeholderData: keepPreviousData,
  });
  const totalPages = data?.totalPages || 0;

  const closeModal = () => setIsModalOpen(false);

  const queryClient = useQueryClient();

  const handleCreateSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["notes"] });
    setIsModalOpen(false);
  };
  const handleSearch = useDebouncedCallback((value: string) => {
    setSearchValue(value);
    setPage(1);
  }, 500);

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox onSearch={handleSearch} />
        <Pagination totalPages={totalPages} page={page} setPage={setPage} />
        <button className={css.button} onClick={() => setIsModalOpen(true)}>
          Create note +
        </button>
      </header>
      {isSuccess && data.notes.length > 0 && <NoteList notes={data.notes} />}
      {isModalOpen && (
        <Modal onClose={closeModal}>
          <NoteForm onCancel={closeModal} onSuccess={handleCreateSuccess} />
        </Modal>
      )}
    </div>
  );
}

export default App;
