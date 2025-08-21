import { Text, View,TextInput,Button, StyleSheet,ScrollView,KeyboardAvoidingView, Platform, Alert } from "react-native";
import { useEffect, useState } from "react";
import Checkbox from "expo-checkbox"
import { Picker } from "@react-native-picker/picker"
import * as SQLite from "expo-sqlite";

export default function Index() {
  const [form,setForm] = useState({
    name:"",
    email:"",
    password:"",
    gender: "male",
    country: "IN",
    description: "",
    accepted:false,
  })

  const [users, setUsers] = useState<any[]>([]);
  const db = SQLite.openDatabaseSync("mydb.db");

 useEffect(() => {
    (async () => {
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT, password TEXT, gender TEXT, country TEXT, description TEXT);"
        );
      });
    })();
  }, []);

  // ✅ Insert into table
  const handleSubmit = async () => {
    if (!form.name || !form.email) {
      alert("Please fill all fields");
      return;
    }
    if (!form.email.includes("@")) {
      alert("Invalid email address");
      return;
    }
    if (!form.accepted) {
      alert("Please accept terms & conditions");
      return;
    }

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        "INSERT INTO users (name, email, password, gender, country, description) VALUES (?, ?, ?, ?, ?, ?);",
        [form.name, form.email, form.password, form.gender, form.country, form.description]
      );
    });

    alert("✅ User saved successfully!");
    fetchUsers();
  };

  // ✅ Fetch data
  const fetchUsers = async () => {
    await db.withTransactionAsync(async () => {
      const result = await db.getAllAsync("SELECT * FROM users;");
      setUsers(result);
      console.log("Users:", result);
    });
  }

const deleteUsersTable = async () => {
  await db.withTransactionAsync(async () => {
    await db.runAsync("DROP TABLE IF EXISTS users;");
  });
  alert("🗑️ Users table deleted!");
  setUsers([]); // clear state too
};

  

  return (
    <ScrollView 
    contentContainerStyle={[styles.container,{padding:20,paddingBottom:40}]}
    keyboardShouldPersistTaps="handled"
    >
      
      {/* Name */}
      <Text style={styles.label}>Name:</Text>
      <TextInput 
      style={styles.input}
      placeholder="Enter your name"
      value={form.name}
      onChangeText={(text) => setForm({...form,name:text})}
      />

      {/* Email */}
      <Text style={styles.label}>Email:</Text>
      <TextInput
      style={styles.input}
      placeholder="Enter your email"
      value={form.email}
      onChangeText={(text)=> setForm({...form,email:text})}
      keyboardType="email-address"
      />

      {/* Password */}
      <Text style={styles.label}>Password</Text>
      <TextInput
      style={styles.input}
      placeholder="Enter password"
      value={form.password}
      onChangeText={(text) => setForm({...form, password: text})}
      secureTextEntry
      />

      {/* Gender (radio button) */}
      <Text style={styles.label}>Gender</Text>
      <View style = {{flexDirection:"row", marginBottom: 16 }}>
        <Button
        title="Male"
        onPress={() => setForm({...form,gender:"male"})}
        color={form.gender === "male" ? "blue":"gray"}
        />
        <View style={{width: 10}}/>
        <Button
          title="Female"
          onPress={() => setForm({...form,gender:"female"})}
          color={form.gender === "female" ? "blue" : "gray"}
        />
      </View>

      {/* country (dropdown) */}
      <Text style={styles.label}>Country:</Text>
      <Picker
        selectedValue={form.country}
        onValueChange={(value) => setForm({...form,country:value})}
        style={styles.input}
      >
        <Picker.Item label="India" value="IN"/>
        <Picker.Item label="USA" value="US"/>
        <Picker.Item label="UK" value="UK"/>
      </Picker>

      {/* Description */}
      <Text style={styles.label}> Description:</Text>
      <TextInput
      style={[styles.input,{height:80}]}
      placeholder="Write something..."
      value={form.description}
      onChangeText={(text) => setForm({...form,description:text})}
      multiline
      />

    {/*checkbox*/}
    <View style={{flexDirection: "row", alignItems: "center", marginBottom: 16}}>
      <Checkbox
      value={form.accepted}
      onValueChange={(val) => setForm({...form, accepted: val})}
      />
      <Text style={{marginLeft:8}}>I accept terms & conditions</Text>
    </View>

      <Button title="Submit" onPress={handleSubmit}/>

      <Button title="Show Users" onPress={fetchUsers}/>

      {users.map((u,i) => (
        <Text key={i}>{u.name} - {u.email}</Text>
      ))}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,justifyContent:"center",padding:20},
  label:{fontSize: 16,marginBottom:8},
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 5,
    marginBottom: 16,
  },
});

