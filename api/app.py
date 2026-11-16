
from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)

# Allow your local frontend to communicate with Flask.
CORS(app)


# DATABASE CONNECTION
def connect_db():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="student_db"
    )


# GET: DISPLAY ALL STUDENTS
@app.route("/students", methods=["GET"])
def get_students():
    db = connect_db()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM students ORDER BY id ASC")
        students = cursor.fetchall()

        return jsonify(students)

    except mysql.connector.Error as error:
        return jsonify({"error": str(error)}), 500

    finally:
        cursor.close()
        db.close()


# POST: ADD A STUDENT
@app.route("/students", methods=["POST"])
def add_student():
    data = request.get_json(silent=True)

    required_fields = [
        "id_number",
        "full_name",
        "email",
        "course",
        "section"
    ]

    if not data or any(
        not isinstance(data.get(field), str) or not data[field].strip()
        for field in required_fields
    ):
        return jsonify({"error": "All fields are required."}), 400

    db = connect_db()
    cursor = db.cursor()

    try:
        sql = """
            INSERT INTO students
            (id_number, full_name, email, course, section)
            VALUES (%s, %s, %s, %s, %s)
        """

        values = tuple(data[field].strip() for field in required_fields)

        cursor.execute(sql, values)
        db.commit()

        return jsonify({
            "message": "Student added successfully."
        }), 201

    except mysql.connector.IntegrityError:
        db.rollback()
        return jsonify({"error": "Student ID already exists."}), 409

    except mysql.connector.Error as error:
        db.rollback()
        return jsonify({"error": str(error)}), 500

    finally:
        cursor.close()
        db.close()


# PUT: UPDATE A STUDENT
@app.route("/students/<id_number>", methods=["PUT"])
def update_student(id_number):
    data = request.get_json(silent=True)

    required_fields = ["full_name", "email", "course", "section"]

    if not data or any(
        not isinstance(data.get(field), str) or not data[field].strip()
        for field in required_fields
    ):
        return jsonify({"error": "All fields are required."}), 400

    db = connect_db()
    cursor = db.cursor()

    try:
        # Check whether the student exists.
        cursor.execute(
            "SELECT id FROM students WHERE id_number = %s",
            (id_number,)
        )

        if cursor.fetchone() is None:
            return jsonify({"error": "Student not found."}), 404

        sql = """
            UPDATE students
            SET full_name = %s,
                email = %s,
                course = %s,
                section = %s
            WHERE id_number = %s
        """

        values = (
            data["full_name"].strip(),
            data["email"].strip(),
            data["course"].strip(),
            data["section"].strip(),
            id_number
        )

        cursor.execute(sql, values)
        db.commit()

        return jsonify({
            "message": "Student updated successfully."
        })

    except mysql.connector.Error as error:
        db.rollback()
        return jsonify({"error": str(error)}), 500

    finally:
        cursor.close()
        db.close()


# DELETE: REMOVE A STUDENT
@app.route("/students/<id_number>", methods=["DELETE"])
def delete_student(id_number):
    db = connect_db()
    cursor = db.cursor()

    try:
        cursor.execute(
            "DELETE FROM students WHERE id_number = %s",
            (id_number,)
        )

        if cursor.rowcount == 0:
            return jsonify({"error": "Student not found."}), 404

        db.commit()

        return jsonify({
            "message": "Student deleted successfully."
        })

    except mysql.connector.Error as error:
        db.rollback()
        return jsonify({"error": str(error)}), 500

    finally:
        cursor.close()
        db.close()


# START THE API SERVER
if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
