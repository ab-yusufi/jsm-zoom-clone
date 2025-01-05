'use client'

import HomeCard from "./HomeCard"
import { useState } from "react";
import { useRouter } from "next/navigation";
import MeetingModal from "./MeetingModal";
import { useUser } from "@clerk/nextjs";
import { Call, useStreamVideoClient } from "@stream-io/video-react-sdk";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "./ui/textarea";
import ReactDatePicker from 'react-datepicker';

const MeetingTypeList = () => {
    const router = useRouter();

    const [meetingState, setMeetingState] = useState<'isScheduleMeeting' | 'isJoiningMeeting' | 'isInstantMeeting' | undefined>(undefined);

    const { user } = useUser();
    const client = useStreamVideoClient();
    const [values, setValues] = useState({
        dateTime: new Date(),
        description: "",
        link: ""
    });

    const [callDetails, setCallDetails] = useState<Call>();

    const [buttonText, setButtonText] = useState("Start Meeting");

    const { toast } = useToast();

    const createMeeting = async () => {
        console.log(callDetails)
        console.log(setValues)
        setButtonText("Creating...Please Wait");
        if (!client || !user) return;

        try {
            if (!values.dateTime) {
                toast({ title: "Please select a date and time" });
                return;
            }
            const id = crypto.randomUUID();
            const call = client.call('default', id);

            if (!call) throw new Error("Failed to create call");

            const startsAt = values.dateTime.toISOString() || new Date(Date.now()).toISOString();

            const description = values.description || 'Instant Meeting';

            await call.getOrCreate({
                data: {
                    starts_at: startsAt,
                    custom: {
                        description
                    }
                }
            })


            setCallDetails(call);

            if (!values.description) {
                router.push(`/meeting/${call.id}`)
            }

            toast({ title: "Meeting created" })
        } catch (error) {
            console.log(error);
            toast({
                title: "Failed to create meeting"
            })
        }
    }

    const meetingLink = `${process.env.NEXT_PUBLIC_BASE_URL}/meeting/${callDetails?.id}`
    return (
        <section className='grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4'>
            <HomeCard
                img="/icons/add-meeting.svg"
                title="New Meetings"
                desc="Start and instant meeting"
                color="bg-orange-1"
                handleClick={() => {
                    setMeetingState('isInstantMeeting')
                }}
            />
            <HomeCard
                img="/icons/schedule.svg"
                title="Schedule Meetings"
                desc="Plan your meeting"
                color="bg-blue-1"
                handleClick={() => {
                    setMeetingState('isScheduleMeeting')
                }}
            />
            <HomeCard
                img="/icons/recordings.svg"
                title="View Recordings"
                desc="Check out your recordings"
                color="bg-purple-1"
                handleClick={() => router.push('/recordings')}
            />
            <HomeCard
                img="/icons/join-meeting.svg"
                title="Join Meeting"
                desc="via invitation link"
                color="bg-yellow-1"
                handleClick={() => {
                    setMeetingState('isJoiningMeeting')
                }}
            />
            {!callDetails ? (
                <MeetingModal
                    isOpen={meetingState == 'isScheduleMeeting'}
                    onClose={() => setMeetingState(undefined)}
                    title='Create Meeting'
                    handleClick={createMeeting}
                >
                    <div className="flex flex-col gap-2.5">
                        <label className="text-base text-normal leading-[22px] text-sky-2">
                            Add a description
                        </label>
                        <Textarea className="focus-visible:ring-0 focus-visible:ring-offset-0"
                            onChange={(e) => {
                                setValues({ ...values, description: e.target.value })
                            }} />
                    </div>
                    <div className="flex w-full flex-col gap-2.5">
                        <label className="text-base text-normal leading-[22px] text-sky-2">
                            Select Date and Time
                        </label>
                        <ReactDatePicker
                            selected={values.dateTime}
                            onChange={(date) => setValues({ ...values, dateTime: date! })}
                            showTimeSelect
                            timeFormat="HH:mm"
                            timeIntervals={15}
                            timeCaption="time"
                            dateFormat="MMMM d, yyyy h:mm aa"
                            className="w-full rounded bg-dark-2 p-2 focus:outline-none"
                        />
                    </div>
                </MeetingModal>
            ) : (<MeetingModal
                isOpen={meetingState == 'isScheduleMeeting'}
                onClose={() => setMeetingState(undefined)}
                title='Meeting Created'
                className='text-center'
                handleClick={() => {
                    navigator.clipboard.writeText(meetingLink);

                    toast({ title: "Link Copied" });
                }}
                image="/icons/checked.svg"
                buttonIcon="/icons/copy.svg"
                buttonText="Copy Meeting Link"
            />)}

            <MeetingModal
                isOpen={meetingState == 'isInstantMeeting'}
                onClose={() => setMeetingState(undefined)}
                title='Start an instant meeting'
                className='text-center'
                buttonText={buttonText}
                handleClick={createMeeting}
            />

        </section>
    )
}

export default MeetingTypeList