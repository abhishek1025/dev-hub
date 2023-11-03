import moment from "moment";
import { Link } from "react-router-dom";
import {
    AiOutlineLike,
    AiFillLike,
    AiOutlineClockCircle,
} from "react-icons/ai";
import { FaRegCommentDots } from "react-icons/fa";
import { HiOutlineEye } from "react-icons/hi";
import { BsBookmarkCheck, BsFillBookmarkCheckFill } from "react-icons/bs";
import { Option, Select } from "@material-tailwind/react";
import TextEditor from "../components/TextEditor";
import { ButtonWithHoverEffect } from "components/Buttons";
import { useState } from "react";
import { showNotification } from "utils/alerts";
import Markdown from "react-markdown";
import rehypeRaw from "rehype-raw";

const ans = `<h1>Debouching in react</h1>
<p><em><strong>Debouncing in React</strong></em> is a technique used to ensure that time-consuming tasks do not fire so often, making them more efficient. It's often used with events like scrolling or typing, where you want to delay the execution of a function until after a certain amount of time has passed since the last time the event was triggered.</p>
<pre class="language-javascript"><code>import React, { useState } from 'react';

const DebouncedInput = () =&gt; {
  const [searchTerm, setSearchTerm] = useState('');

  const handleInputChange = (event) =&gt; {
    setSearchTerm(event.target.value);
  };

  // Define a debounced version of the search function
  const debouncedSearch = debounce((term) =&gt; {
    console.log('Searching for:', term);
    // Perform your search or any other action here
  }, 1000); // 1000ms (1 second) delay

  // Attach the debounced function to an event (e.g., onChange)
  const handleSearch = () =&gt; {
    debouncedSearch(searchTerm);
  };

  return (
    &lt;div&gt;
      &lt;input
        type="text"
        value={searchTerm}
        onChange={handleInputChange}
        placeholder="Search..."
      /&gt;
      &lt;button onClick={handleSearch}&gt;Search&lt;/button&gt;
    &lt;/div&gt;
  );
};

// Debounce function
function debounce(func, wait) {
  let timeout;
  return function (...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() =&gt; func.apply(context, args), wait);
  };
}

export default DebouncedInput;</code></pre>
<p>&nbsp;</p>
<ul>
<li>in this example, we have a component named&nbsp;<code>DebouncedInput</code>. It renders an input field and a button. When the input field value changes, the <code>handleInputChange</code> function is called, updating the <code>searchTerm</code> state.</li>
<li>The <code>debounce</code> function is defined separately. It returns a new function that wraps the original function you want to debounce. This new function will delay the execution of the original function until after a specified amount of time (<code>wait</code>) has passed since the last time it was called. In this case, we're using <code>1000ms</code> (1 second) as the delay.</li>
<li>In <code>handleSearch</code>, we call the <code>debouncedSearch</code> function with the current <code>searchTerm</code> value. This means that the actual search function will be called at most once every second, even if the user is typing quickly.</li>
<li>Keep in mind that you might need to adjust the debounce time (<code>wait</code>) depending on your specific use case and performance requirements.</li>
</ul>
`;

const QuestionSummary = () => {
    const [votingStatus, setVotingStatus] = useState("upVote");
    const [isQuesAddedInCollection, setIsQuesAddedInCollection] =
        useState(false);

    const [answer, setAnswer] = useState("");

    const postAnswer = () => {
        if (!answer || answer.split("").length < 50) {
            showNotification({
                icon: "error",
                title: "error!",
                message: "Minimum 50 characters is required",
            });
            return;
        }

        console.log(answer);
    };

    return (
        <div className="bg-white p-5 rounded space-y-7">
            {/* Header */}
            <section className="flex flex-col md:flex-row justify-between items-start gap-y-5 md:items-center flex-wrap">
                <Link to="">
                    <div className="flex items-center  gap-x-2">
                        <div className="w-[20px] h-[20px] border border-blue-300 rounded-full">
                            <img
                                src="https://avatars.githubusercontent.com/u/55258560?v=4"
                                alt="user"
                                className="w-full h-full rounded-full"
                            />
                        </div>
                        <p className="font-semibold text-sm">
                            Abhishek Shrestha
                        </p>
                    </div>
                </Link>

                <div className="flex gap-x-7">
                    <div className="flex items-center gap-x-2">
                        {votingStatus === "upVote" ? (
                            <AiFillLike
                                className="text-blue-700 text-2xl cursor-pointer"
                                onClick={() => {
                                    setVotingStatus(null);
                                }}
                            />
                        ) : (
                            <AiOutlineLike
                                className="text-blue-400 text-2xl cursor-pointer"
                                onClick={() => {
                                    setVotingStatus("upVote");
                                }}
                            />
                        )}
                        <p className="text-xs px-2 py-1 rounded bg-blue-100">
                            10
                        </p>
                    </div>

                    <div className="flex items-center gap-x-2">
                        {votingStatus === "downVote" ? (
                            <AiFillLike
                                className="text-blue-700 text-2xl cursor-pointer rotate-180"
                                onClick={() => {
                                    setVotingStatus(null);
                                }}
                            />
                        ) : (
                            <AiOutlineLike
                                className="text-blue-400 text-2xl cursor-pointer rotate-180"
                                onClick={() => {
                                    setVotingStatus("downVote");
                                }}
                            />
                        )}
                        <p className="text-xs px-2 py-1 rounded bg-blue-100">
                            10
                        </p>
                    </div>

                    <div>
                        {isQuesAddedInCollection ? (
                            <BsFillBookmarkCheckFill
                                className="text-blue-700 text-2xl cursor-pointer"
                                onClick={() =>
                                    setIsQuesAddedInCollection((prev) => !prev)
                                }
                            />
                        ) : (
                            <BsBookmarkCheck
                                className="text-blue-400 text-2xl cursor-pointer"
                                onClick={() =>
                                    setIsQuesAddedInCollection((prev) => !prev)
                                }
                            />
                        )}
                    </div>
                </div>
            </section>

            <div className="space-y-3">
                {/* Question title */}
                <h1 className="font-semibold text-2xl">
                    Optimizing CSS Delivery in a Web Application?
                </h1>

                {/* Question Statistics */}
                <div className="flex flex-wrap gap-y-3 items-center gap-x-7">
                    <div className="flex items-center gap-x-1 text-sm">
                        <AiOutlineClockCircle />
                        {/* <span className="text-xs"> 10 Votes</span> */}
                        <span className="text-xs">
                            asked{" "}
                            {moment(new Date("2002-10-12 12:00 AM")).fromNow()}{" "}
                        </span>
                    </div>

                    <div className="flex items-center gap-x-1 text-sm">
                        <FaRegCommentDots />
                        <span className="text-xs"> 12 answers</span>
                    </div>

                    <div className="flex items-center gap-x-1 text-sm">
                        <HiOutlineEye />
                        <span className="text-xs">3.2K views</span>
                    </div>
                </div>

                {/* Question Explanation */}
                <div className="unreset">
                    <div className="border-t mb-5" />
                    <p>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit.
                        Asperiores, quo aperiam libero commodi nihil, dolore
                        magni quidem possimus nulla illum accusantium error
                        ipsum repudiandae mollitia molestias fuga! Blanditiis
                        illo eos veritatis obcaecati qui illum commodi assumenda
                        mollitia maiores quasi, unde laborum nisi similique,
                        quos laudantium! Possimus placeat ut veritatis porro rem
                        minima, amet libero sit fuga vitae qui deleniti debitis
                        beatae quos quisquam doloremque tempore dolorem
                        accusamus dolore quis ipsa nostrum laudantium tenetur!
                        Distinctio id facilis eum laudantium provident fuga
                        libero, assumenda molestias nobis cumque velit nostrum
                        veniam cupiditate itaque impedit voluptates nulla nisi
                        illum, incidunt perferendis quo. Nihil cumque cupiditate
                        et facere molestias, nulla corrupti rerum quia libero
                        similique aperiam, eligendi doloremque, mollitia dolore
                        ducimus fuga. Magni molestias et eos modi temporibus,
                        provident vel corrupti, nesciunt quia voluptatem in
                        quidem numquam amet harum nisi recusandae architecto qui
                        consectetur? Eos omnis voluptates vitae at ea iste
                        officia, quos sed magni.
                    </p>
                    <p>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit.
                        Asperiores, quo aperiam libero commodi nihil, dolore
                        magni quidem possimus nulla illum accusantium error
                        ipsum repudiandae mollitia molestias fuga! Blanditiis
                        illo eos veritatis obcaecati qui illum commodi assumenda
                        mollitia maiores quasi, unde laborum nisi similique,
                        quos laudantium! Possimus placeat ut veritatis porro rem
                        minima, amet libero sit fuga vitae qui deleniti debitis
                        beatae quos quisquam doloremque tempore dolorem
                        accusamus dolore quis ipsa nostrum laudantium tenetur!
                        Distinctio id facilis eum laudantium provident fuga
                        libero, assumenda molestias nobis cumque velit nostrum
                        veniam cupiditate itaque impedit voluptates nulla nisi
                        illum, incidunt perferendis quo. Nihil cumque cupiditate
                        et facere molestias, nulla corrupti rerum quia libero
                        similique aperiam, eligendi doloremque, mollitia dolore
                        ducimus fuga. Magni molestias et eos modi temporibus,
                        provident vel corrupti, nesciunt quia voluptatem in
                        quidem numquam amet harum nisi recusandae architecto qui
                        consectetur? Eos omnis voluptates vitae at ea iste
                        officia, quos sed magni.
                    </p>

                    <div className="border-b mt-5" />
                </div>

                <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                    <h2 className="text-xl font-semibold text-blue-500">
                        25 Answers
                    </h2>

                    <div>
                        <Select name="" id="" label="Sort Answers by">
                            <Option value="Highest votes">
                                Highest Votes (Default)
                            </Option>
                            <Option value="">Lowest Votes</Option>
                            <Option value="">Most recent</Option>
                            <Option value="">Oldest</Option>
                        </Select>
                    </div>
                </div>

                {/* Answer Section */}
                <Answer />

                {/* Write Answer Section */}
                <div className="space-y-7">
                    <h2 className="text-xl font-semibold">
                        Write your answer here
                    </h2>

                    <TextEditor
                        onEditorChange={(ans, editor) => setAnswer(ans)}
                        height={400}
                    />

                    <div>
                        <ButtonWithHoverEffect
                            type="button"
                            className="w-[200px] rounded-3xl"
                            onClick={postAnswer}
                        >
                            Post an answer
                        </ButtonWithHoverEffect>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Answer = () => {
    const [votingStatus, setVotingStatus] = useState("upVote");

    return (
        <div className="py-8 space-y-8">
            <div>
                {/* User name and answer votes */}
                <section className="flex justify-between items-center flex-wrap">
                    <Link to="">
                        <div className="flex items-center  gap-x-2">
                            <div className="w-[20px] h-[20px] border border-blue-300 rounded-full">
                                <img
                                    src="https://avatars.githubusercontent.com/u/55258560?v=4"
                                    alt="user"
                                    className="w-full h-full rounded-full"
                                />
                            </div>
                            <p className="font-semibold text-sm">
                                Abhishek Shrestha
                            </p>
                        </div>
                    </Link>

                    <div className="flex gap-x-7">
                        <div className="flex items-center gap-x-2">
                            {votingStatus === "upVote" ? (
                                <AiFillLike
                                    className="text-blue-700 text-2xl cursor-pointer"
                                    onClick={() => {
                                        setVotingStatus(null);
                                    }}
                                />
                            ) : (
                                <AiOutlineLike
                                    className="text-blue-400 text-2xl cursor-pointer"
                                    onClick={() => {
                                        setVotingStatus("upVote");
                                    }}
                                />
                            )}

                            <p className="text-xs px-2 py-1 rounded bg-blue-100">
                                10
                            </p>
                        </div>

                        <div className="flex items-center gap-x-2">
                            {votingStatus === "downVote" ? (
                                <AiFillLike
                                    className="text-blue-700 text-2xl cursor-pointer rotate-180"
                                    onClick={() => {
                                        setVotingStatus(null);
                                    }}
                                />
                            ) : (
                                <AiOutlineLike
                                    className="text-blue-400 text-2xl cursor-pointer rotate-180"
                                    onClick={() => {
                                        setVotingStatus("downVote");
                                    }}
                                />
                            )}
                            <p className="text-xs px-2 py-1 rounded bg-blue-100">
                                10
                            </p>
                        </div>
                    </div>
                </section>

                <div className="flex items-center gap-x-1 text-sm mt-2 ml-6">
                    <AiOutlineClockCircle />
                    {/* <span className="text-xs"> 10 Votes</span> */}
                    <span className="text-xs">
                        Answered{" "}
                        {moment(new Date("2002-10-12 12:00 AM")).fromNow()}{" "}
                    </span>
                </div>
            </div>

            {/* Question's answr */}
            <div className="text-justify space-y-4 overflow-x-auto">
                {/* <div
                    className="unreset"
                    dangerouslySetInnerHTML={{ __html: ans }}
                ></div> */}

                <div className="unreset">
                    <Markdown rehypePlugins={[rehypeRaw]}>{ans}</Markdown>
                </div>

                <div className="border-b mt-5" />
            </div>
        </div>
    );
};

export default QuestionSummary;
