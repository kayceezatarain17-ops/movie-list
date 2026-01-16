// CINEMAX APP - Watchlist + Reviews + Login
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Modal, Alert } from 'react-native';
import { useState } from 'react';

export default function App() {
  // AUTH
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isSignup, setIsSignup] = useState(false);

  // USERS
  const [users, setUsers] = useState([
    { user_id: 1, username: 'admin', email: 'admin@mail.com', password: 'admin' }
  ]);

  // GENRES
  const [genres, setGenres] = useState([
    { genre_id: 1, genre_name: 'Sci-Fi' },
    { genre_id: 2, genre_name: 'Adventure' },
    { genre_id: 3, genre_name: 'Thriller' },
    { genre_id: 4, genre_name: 'Romance' },
    { genre_id: 5, genre_name: 'Comedy' }
  ]);

  // MOVIES
  const [movies, setMovies] = useState([]);

  // REVIEWS
  const [reviews, setReviews] = useState([]);

  // MODALS
  const [showAddMovie, setShowAddMovie] = useState(false);
  const [newMovieTitle, setNewMovieTitle] = useState('');
  const [newMovieGenre, setNewMovieGenre] = useState(genres[0].genre_id);
  const [newReview, setNewReview] = useState('');
  const [newRating, setNewRating] = useState(5);

  // AUTH HANDLERS
  const handleLogin = () => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) { setCurrentUser(user); setIsLoggedIn(true); } 
    else Alert.alert('Error','Invalid credentials');
  };

  const handleSignup = () => {
    if(!username || !email || !password) return Alert.alert('Error','Fill all fields');
    if(users.find(u => u.email === email)) return Alert.alert('Error','Email exists');
    const newUser = { user_id: users.length+1, username, email, password };
    setUsers([...users,newUser]);
    Alert.alert('Success','Account created!');
    setIsSignup(false); setUsername(''); setEmail(''); setPassword('');
  };

  const handleLogout = () => { setIsLoggedIn(false); setCurrentUser(null); setEmail(''); setPassword(''); };

  // ADD MOVIE
  const addMovie = () => {
    if(!newMovieTitle || !newReview) return Alert.alert('Error','Fill all fields');
    const movieId = movies.length + 1;
    const movie = { movie_id: movieId, title: newMovieTitle, genre_id: newMovieGenre, user_id: currentUser.user_id };
    setMovies([...movies,movie]);
    const review = { review_id: reviews.length+1, movie_id: movieId, user_id: currentUser.user_id, rating: newRating, comment: newReview };
    setReviews([...reviews,review]);
    Alert.alert('Success','Movie added to your watchlist!');
    setNewMovieTitle(''); setNewReview(''); setNewRating(5); setShowAddMovie(false);
  };

  const getGenreName = (id) => genres.find(g=>g.genre_id===id)?.genre_name || 'Unknown';
  const getUserMovies = () => movies.filter(m=>m.user_id===currentUser.user_id);

  // LOGIN SCREEN
  if(!isLoggedIn) {
    return (
      <View style={styles.container}>
        <StatusBar style="light"/>
        <Text style={styles.logo}>🎬 Movie List</Text>
        <Text style={styles.subtitle}>{isSignup ? 'Sign up to continue' : 'Welcome back!'}</Text>
        {isSignup && <TextInput style={styles.input} placeholder="Username" placeholderTextColor="#aaa" value={username} onChangeText={setUsername} />}
        <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#aaa" value={email} onChangeText={setEmail} keyboardType="email-address"/>
        <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#aaa" value={password} onChangeText={setPassword} secureTextEntry/>
        <TouchableOpacity style={styles.button} onPress={isSignup ? handleSignup : handleLogin}>
          <Text style={styles.btnText}>{isSignup ? 'Sign Up' : 'Login'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={()=>setIsSignup(!isSignup)}>
          <Text style={styles.switch}>{isSignup ? 'Have an account? Login' : 'No account? Sign Up'}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // MAIN APP
  return (
    <View style={styles.container}>
      <StatusBar style="light"/>
      <View style={styles.header}>
        <Text style={styles.logo}>Movie List</Text>
        <TouchableOpacity onPress={handleLogout}><Text style={styles.logout}>Logout</Text></TouchableOpacity>
      </View>

      <ScrollView style={{flex:1}}>
        <TouchableOpacity style={styles.addButton} onPress={()=>setShowAddMovie(true)}>
          <Text style={styles.btnText}>➕ Add Watched Movie</Text>
        </TouchableOpacity>

        {getUserMovies().map(m=>{
          const revs = reviews.filter(r=>r.movie_id===m.movie_id);
          const avgRating = revs.length ? (revs.reduce((a,b)=>a+b.rating,0)/revs.length).toFixed(1) : 'N/A';
          return (
            <View key={m.movie_id} style={styles.movieCard}>
              <Text style={styles.movieTitle}>{m.title}</Text>
              <Text style={styles.movieGenre}>{getGenreName(m.genre_id)}</Text>
              <Text style={styles.movieRating}>⭐ {avgRating}</Text>
              {revs.map(r=><Text key={r.review_id} style={styles.review}>"{r.comment}" ({r.rating}/5)</Text>)}
            </View>
          );
        })}
      </ScrollView>

      {/* ADD MOVIE MODAL */}
      <Modal visible={showAddMovie} transparent animationType="slide">
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Watched Movie</Text>
            <TextInput style={styles.input} placeholder="Movie Title" placeholderTextColor="#aaa" value={newMovieTitle} onChangeText={setNewMovieTitle}/>
            <Text style={{color:'#fff', marginBottom:5}}>Genre:</Text>
            <ScrollView horizontal style={{marginBottom:10}}>
              {genres.map(g=>(
                <TouchableOpacity key={g.genre_id} onPress={()=>setNewMovieGenre(g.genre_id)} style={{padding:10, marginRight:10, backgroundColor: newMovieGenre===g.genre_id?'#8b5cf6':'#333', borderRadius:10}}>
                  <Text style={{color:'#fff'}}>{g.genre_name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput style={styles.input} placeholder="Your Review" placeholderTextColor="#aaa" value={newReview} onChangeText={setNewReview}/>
            <Text style={{color:'#fff', marginBottom:5}}>Rating: {newRating}/5</Text>
            <ScrollView horizontal style={{marginBottom:10}}>
              {[1,2,3,4,5].map(n=>(
                <TouchableOpacity key={n} onPress={()=>setNewRating(n)}><Text style={{fontSize:30, margin:5}}>{n<=newRating?'⭐':'☆'}</Text></TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.button} onPress={addMovie}><Text style={styles.btnText}>Add Movie</Text></TouchableOpacity>
            <TouchableOpacity style={{alignItems:'center', marginTop:10}} onPress={()=>setShowAddMovie(false)}><Text style={{color:'#aaa'}}>Cancel</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1, backgroundColor:'#0f0f1e', padding:20},
  logo:{fontSize:32, fontWeight:'bold', color:'#8b5cf6', marginBottom:10},
  subtitle:{color:'#aaa', marginBottom:20},
  input:{backgroundColor:'#1a1a2e', color:'#fff', borderRadius:10, padding:12, marginBottom:12},
  button:{backgroundColor:'#8b5cf6', padding:15, borderRadius:12, alignItems:'center'},
  btnText:{color:'#fff', fontWeight:'bold'},
  switch:{color:'#8b5cf6', marginTop:12, textAlign:'center'},
  header:{flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:20},
  logout:{color:'#fbbf24', fontWeight:'bold'},
  addButton:{backgroundColor:'#8b5cf6', padding:15, borderRadius:12, alignItems:'center', marginBottom:15},
  movieCard:{backgroundColor:'#1a1a2e', padding:15, borderRadius:12, marginBottom:10},
  movieTitle:{color:'#fff', fontSize:18, fontWeight:'bold'},
  movieGenre:{color:'#aaa', marginBottom:5},
  movieRating:{color:'#fbbf24', fontWeight:'bold'},
  review:{color:'#ccc', marginLeft:5},
  modal:{flex:1, justifyContent:'center', backgroundColor:'rgba(0,0,0,0.8)'},
  modalContent:{backgroundColor:'#1a1a2e', margin:20, borderRadius:12, padding:20}
});
