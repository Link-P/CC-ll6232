
https://github.com/user-attachments/assets/351d744f-c831-4cfa-9ac8-c7d3521e686a

I wanted to make a game similar to Breakout. So, I used teachable machine train three classes for three state, moving left, moving right, and staying still. I placed blue and green Post-it notes on a white background to train the mode. The blue square on white paper means moving left. The green square on whiye paper means moving right. When only my face is in the camera view, it means staying still. Then I created the basic game elements in p5js, the paddle, the ball, and the collision detection. 

![P1](./image/left.jpg)
![P2](./image/right.jpg)

Actually, at first, I wanted to use my thumbs to indicate the direction, because I though this would be more direct and clear. However, during training, I found that the recognition is not very stable. I'm not sure if my backgound is too messy, if my hands and face are hard for the model to divide, or if there is another reason. I tried adding more training samples, but the model still could not consistently recognize the left and right thumb gesture.

After connecting the model to p5js, I also had problems when I updated the model and unloaded it to the cloud. Sometimes p5js did not seem to load the updated model. and it had difficulty recognizing some classes. The recognition results are different from what I saw in teachable machine. So I downloaded the model. I found that this worked more reliably and give results closer to those in teachable machine.
