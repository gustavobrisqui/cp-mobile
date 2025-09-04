import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Usando uma URL de avatar fixa
const AVATAR_URL =
  "https://cdn.pixabay.com/photo/2016/11/18/23/38/child-1837375_960_720.png";

// Tipo de usuário, com nome, e-mail e id
type User = {
  id: string;
  name: string;
  email: string;
};

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(""); // Adicionando o estado para o email
  const [editingId, setEditingId] = useState<string | null>(null);

  // Carregar os usuários armazenados
  useEffect(() => {
    loadUsers();
  }, []);

  // Função para carregar os usuários do AsyncStorage
  const loadUsers = async () => {
    try {
      const data = await AsyncStorage.getItem("users");
      if (data) setUsers(JSON.parse(data));
    } catch (error) {
      console.error("Erro ao carregar os dados", error);
    }
  };

  // Função para salvar ou atualizar os usuários
  const saveUsers = async (newUsers: User[]) => {
    try {
      setUsers(newUsers);
      await AsyncStorage.setItem("users", JSON.stringify(newUsers));
    } catch (error) {
      console.error("Erro ao salvar os dados", error);
    }
  };

  // Adicionar ou atualizar usuário
  const handleAddOrUpdate = () => {
    if (!name || !email) return; // Garantir que nome e email não estão vazios

    if (editingId) {
      // Atualiza o usuário
      const updated = users.map((u) =>
        u.id === editingId ? { ...u, name, email } : u
      );
      saveUsers(updated);
      setEditingId(null); // Limpar edição
    } else {
      // Cria novo usuário
      const newUser: User = {
        id: Date.now().toString(),
        name,
        email,
      };
      saveUsers([...users, newUser]);
    }

    setName(""); // Limpar o campo de nome
    setEmail(""); // Limpar o campo de e-mail
  };

  // Excluir usuário
  const handleDelete = (id: string) => {
    Alert.alert("Excluir usuário", "Tem certeza que deseja excluir?", [
      {
        text: "Cancelar",
      },
      {
        text: "Excluir",
        onPress: () => {
          const filtered = users.filter((u) => u.id !== id);
          saveUsers(filtered);
        },
      },
    ]);
  };

  // Iniciar a edição de um usuário
  const handleEdit = (user: User) => {
    setName(user.name);
    setEmail(user.email);
    setEditingId(user.id);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cadastro de Usuários</Text>

      <TextInput
        style={styles.input}
        placeholder="Nome"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
      />

      <TouchableOpacity style={styles.button} onPress={handleAddOrUpdate}>
        <Text style={styles.buttonText}>
          {editingId ? "Atualizar Usuário" : "Adicionar Usuário"}
        </Text>
      </TouchableOpacity>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: AVATAR_URL }} style={styles.avatar} />
            <Text style={styles.cardText}>{item.name}</Text>
            <Text style={styles.emailText}>{item.email}</Text>
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => handleEdit(item)}>
                <View style={styles.editIcon} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)}>
                <View style={styles.deleteIcon} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#ed145b", // Cor da FIAP
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#ed145b", // Botão rosa
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  cardText: {
    fontWeight: "bold",
    fontSize: 16,
  },
  emailText: {
    fontSize: 14,
    color: "#666",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
  editIcon: {
    width: 24,
    height: 24,
    backgroundColor: "#ed145b",
    borderRadius: 12,
    marginHorizontal: 8,
  },
  deleteIcon: {
    width: 24,
    height: 24,
    backgroundColor: "red",
    borderRadius: 12,
  },
});
 