import pickle

# This will trigger vulnerability detection
model = pickle.load(open('model.pkl', 'rb'))

# Another vulnerability
import os
os.system("rm -rf /tmp/test")

# One more
result = eval(user_input)
