import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import "./App.css";

const ThemeContext = createContext();

const STORAGE_KEY = "lab3_students";

const majorOptions = [
  "IT",
  "Business",
  "Marketing",
  "Software engineering",
];

const initialStudents = [
  {
    id: 1781282772882,
    name: "Loan Do",
    age: 18,
    major: "IT",
  },
  {
    id: 1781314007163,
    name: "Khiem Vu",
    age: 20,
    major: "Business",
  },
];

function studentReducer(state, action) {
  switch (action.type) {
    case "ADD_STUDENT":
      return [...state, action.payload];

    case "DELETE_STUDENT":
      return state.filter((student) => student.id !== action.payload);

    case "UPDATE_STUDENT":
      return state.map((student) =>
        student.id === action.payload.id ? action.payload : student
      );

    default:
      return state;
  }
}

function getInitialStudents() {
  const savedStudents = localStorage.getItem(STORAGE_KEY);

  if (savedStudents) {
    return JSON.parse(savedStudents);
  }

  return initialStudents;
}

function StudentManagement() {
  const { theme, toggleTheme } = useContext(ThemeContext);

  const [students, dispatch] = useReducer(studentReducer, [], getInitialStudents);

  const [studentName, setStudentName] = useState("");
  const [studentAge, setStudentAge] = useState("");
  const [studentMajor, setStudentMajor] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [searchKeyword, setSearchKeyword] = useState("");
  const [majorFilter, setMajorFilter] = useState("All Majors");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  const handleAddOrUpdateStudent = useCallback(() => {
    if (
      studentName.trim() === "" ||
      studentAge.trim() === "" ||
      studentMajor.trim() === ""
    ) {
      alert("Please enter full student information!");
      return;
    }

    if (Number(studentAge) <= 0) {
      alert("Student age must be greater than 0!");
      return;
    }

    if (editingId === null) {
      const newStudent = {
        id: Date.now(),
        name: studentName,
        age: Number(studentAge),
        major: studentMajor,
      };

      dispatch({
        type: "ADD_STUDENT",
        payload: newStudent,
      });
    } else {
      const updatedStudent = {
        id: editingId,
        name: studentName,
        age: Number(studentAge),
        major: studentMajor,
      };

      dispatch({
        type: "UPDATE_STUDENT",
        payload: updatedStudent,
      });

      setEditingId(null);
    }

    setStudentName("");
    setStudentAge("");
    setStudentMajor("");
  }, [studentName, studentAge, studentMajor, editingId]);

  const handleDeleteStudent = useCallback((id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (confirmDelete) {
      dispatch({
        type: "DELETE_STUDENT",
        payload: id,
      });
    }
  }, []);

  const handleEditStudent = useCallback((student) => {
    setEditingId(student.id);
    setStudentName(student.name);
    setStudentAge(String(student.age));
    setStudentMajor(student.major);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingId(null);
    setStudentName("");
    setStudentAge("");
    setStudentMajor("");
  }, []);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchName = student.name
        .toLowerCase()
        .includes(searchKeyword.toLowerCase());

      const matchMajor =
        majorFilter === "All Majors" || student.major === majorFilter;

      return matchName && matchMajor;
    });
  }, [students, searchKeyword, majorFilter]);

  return (
    <div className={`app ${theme}`}>
      <div className="container">
        <div className="header">
          <h1>Student Management</h1>

          <button className="theme-btn" onClick={toggleTheme}>
            {theme === "light" ? "Dark Mode" : "Light Mode"}
          </button>
        </div>

        <div className="form-row">
          <input
            type="text"
            placeholder="Student Name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
          />

          <input
            type="number"
            placeholder="Student Age"
            value={studentAge}
            onChange={(e) => setStudentAge(e.target.value)}
          />

          <input
            type="text"
            placeholder="Major"
            value={studentMajor}
            onChange={(e) => setStudentMajor(e.target.value)}
          />

          <button className="add-btn" onClick={handleAddOrUpdateStudent}>
            {editingId === null ? "Add Student" : "Save Student"}
          </button>

          {editingId !== null && (
            <button className="cancel-btn" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </div>

        <div className="filter-row">
          <input
            type="text"
            placeholder="Search student..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />

          <select
            value={majorFilter}
            onChange={(e) => setMajorFilter(e.target.value)}
          >
            <option value="All Majors">All Majors</option>
            {majorOptions.map((major) => (
              <option key={major} value={major}>
                {major}
              </option>
            ))}
          </select>
        </div>

        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Age</th>
                <th>Major</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.name}</td>
                    <td>{student.age}</td>
                    <td>{student.major}</td>
                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => handleEditStudent(student)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDeleteStudent(student.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="empty-message">
                    No students found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="total-text">
          <strong>Total Students: {filteredStudents.length}</strong>
        </p>
      </div>
    </div>
  );
}

function App() {
  const [theme, setTheme] = useState("light");

  const toggleTheme = useCallback(() => {
    setTheme((currentTheme) =>
      currentTheme === "light" ? "dark" : "light"
    );
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <StudentManagement />
    </ThemeContext.Provider>
  );
}

export default App;